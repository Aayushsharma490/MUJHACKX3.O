import { relations } from "drizzle-orm/relations";
import { astrologers, bookings, users, chatSessions, chatMessages, paymentVerifications, subscriptions, payments } from "./schema";

export const bookingsRelations = relations(bookings, ({one, many}) => ({
	astrologer: one(astrologers, {
		fields: [bookings.astrologerId],
		references: [astrologers.id]
	}),
	user: one(users, {
		fields: [bookings.userId],
		references: [users.id]
	}),
	paymentVerifications: many(paymentVerifications),
	payments: many(payments),
}));

export const astrologersRelations = relations(astrologers, ({many}) => ({
	bookings: many(bookings),
	chatSessions: many(chatSessions),
}));

export const usersRelations = relations(users, ({many}) => ({
	bookings: many(bookings),
	chatSessions: many(chatSessions),
	paymentVerifications_verifiedBy: many(paymentVerifications, {
		relationName: "paymentVerifications_verifiedBy_users_id"
	}),
	paymentVerifications_userId: many(paymentVerifications, {
		relationName: "paymentVerifications_userId_users_id"
	}),
	payments: many(payments),
	subscriptions: many(subscriptions),
}));

export const chatMessagesRelations = relations(chatMessages, ({one}) => ({
	chatSession: one(chatSessions, {
		fields: [chatMessages.sessionId],
		references: [chatSessions.id]
	}),
}));

export const chatSessionsRelations = relations(chatSessions, ({one, many}) => ({
	chatMessages: many(chatMessages),
	astrologer: one(astrologers, {
		fields: [chatSessions.astrologerId],
		references: [astrologers.id]
	}),
	user: one(users, {
		fields: [chatSessions.userId],
		references: [users.id]
	}),
}));

export const paymentVerificationsRelations = relations(paymentVerifications, ({one}) => ({
	user_verifiedBy: one(users, {
		fields: [paymentVerifications.verifiedBy],
		references: [users.id],
		relationName: "paymentVerifications_verifiedBy_users_id"
	}),
	subscription: one(subscriptions, {
		fields: [paymentVerifications.subscriptionId],
		references: [subscriptions.id]
	}),
	booking: one(bookings, {
		fields: [paymentVerifications.bookingId],
		references: [bookings.id]
	}),
	user_userId: one(users, {
		fields: [paymentVerifications.userId],
		references: [users.id],
		relationName: "paymentVerifications_userId_users_id"
	}),
}));

export const subscriptionsRelations = relations(subscriptions, ({one, many}) => ({
	paymentVerifications: many(paymentVerifications),
	payments: many(payments),
	user: one(users, {
		fields: [subscriptions.userId],
		references: [users.id]
	}),
}));

export const paymentsRelations = relations(payments, ({one}) => ({
	subscription: one(subscriptions, {
		fields: [payments.subscriptionId],
		references: [subscriptions.id]
	}),
	booking: one(bookings, {
		fields: [payments.bookingId],
		references: [bookings.id]
	}),
	user: one(users, {
		fields: [payments.userId],
		references: [users.id]
	}),
}));