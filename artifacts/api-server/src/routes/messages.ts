import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { db, conversationsTable, messagesTable, usersTable } from "@workspace/db";
import { requireAuth, type AuthenticatedRequest, createNotification } from "../lib/auth";
import { CreateConversationBody, SendMessageBody } from "@workspace/api-zod";

const router = Router();

async function formatConversation(c: typeof conversationsTable.$inferSelect, currentUserId: number) {
  const participants = await Promise.all(
    c.participantIds.map(async (pid) => {
      const [u] = await db.select().from(usersTable).where(eq(usersTable.id, pid));
      return u ? `${u.firstName} ${u.lastName}` : `User #${pid}`;
    })
  );

  const unreadMessages = await db.select().from(messagesTable).where(
    and(eq(messagesTable.conversationId, c.id))
  );
  const unread = unreadMessages.filter(m => m.senderId !== currentUserId && !m.readAt).length;

  return {
    id: c.id,
    participantIds: c.participantIds,
    participantNames: participants,
    subject: c.subject ?? null,
    lastMessage: c.lastMessage ?? null,
    lastMessageAt: c.lastMessageAt ?? null,
    unreadCount: unread,
    relatedType: c.relatedType ?? null,
    relatedId: c.relatedId ?? null,
    createdAt: c.createdAt,
  };
}

async function formatMessage(m: typeof messagesTable.$inferSelect) {
  const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, m.senderId));
  return {
    id: m.id,
    conversationId: m.conversationId,
    senderId: m.senderId,
    senderName: sender ? `${sender.firstName} ${sender.lastName}` : null,
    senderAvatar: sender?.avatarUrl ?? null,
    content: m.content,
    attachments: m.attachments,
    readAt: m.readAt ?? null,
    createdAt: m.createdAt,
  };
}

router.get("/conversations", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const all = await db.select().from(conversationsTable);
  const myConversations = all.filter(c => c.participantIds.includes(req.user!.id));
  const data = await Promise.all(myConversations.map(c => formatConversation(c, req.user!.id)));
  res.json(data);
});

router.post("/conversations", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const parsed = CreateConversationBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const existing = await db.select().from(conversationsTable);
  const found = existing.find(c =>
    c.participantIds.includes(req.user!.id) && c.participantIds.includes(parsed.data.participantId)
  );

  if (found) {
    res.status(201).json(await formatConversation(found, req.user!.id));
    return;
  }

  const [conversation] = await db.insert(conversationsTable).values({
    participantIds: [req.user!.id, parsed.data.participantId],
    subject: parsed.data.subject ?? null,
    relatedType: parsed.data.relatedType ?? null,
    relatedId: parsed.data.relatedId ?? null,
  }).returning();

  if (parsed.data.initialMessage) {
    await db.insert(messagesTable).values({
      conversationId: conversation.id,
      senderId: req.user!.id,
      content: parsed.data.initialMessage,
    });
    await db.update(conversationsTable).set({ lastMessage: parsed.data.initialMessage, lastMessageAt: new Date() }).where(eq(conversationsTable.id, conversation.id));
  }

  res.status(201).json(await formatConversation(conversation, req.user!.id));
});

router.get("/conversations/:id/messages", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const msgs = await db.select().from(messagesTable).where(eq(messagesTable.conversationId, id));
  const data = await Promise.all(msgs.map(formatMessage));
  res.json({ data, total: data.length, page: 1, limit: 100 });
});

router.post("/conversations/:id/messages", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const convId = parseInt(raw, 10);
  if (isNaN(convId)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const parsed = SendMessageBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [msg] = await db.insert(messagesTable).values({
    conversationId: convId,
    senderId: req.user!.id,
    content: parsed.data.content,
    attachments: parsed.data.attachments ?? [],
  }).returning();

  await db.update(conversationsTable).set({ lastMessage: parsed.data.content, lastMessageAt: new Date() }).where(eq(conversationsTable.id, convId));

  const [conv] = await db.select().from(conversationsTable).where(eq(conversationsTable.id, convId));
  if (conv) {
    const otherParticipants = conv.participantIds.filter(pid => pid !== req.user!.id);
    for (const pid of otherParticipants) {
      await createNotification(pid, "New Message", parsed.data.content.substring(0, 100), "message", "conversation", convId);
    }
  }

  res.status(201).json(await formatMessage(msg));
});

export default router;
