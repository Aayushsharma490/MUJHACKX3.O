import { sqliteTable, AnySQLiteColumn, uniqueIndex, integer, text, real, foreignKey } from "drizzle-orm/sqlite-core"
  import { sql } from "drizzle-orm"

export const astrologers = sqliteTable("astrologers", {
	id: integer().primaryKey({ autoIncrement: true }).notNull(),
	name: text().notNull(),
	email: text().notNull(),
	password: text().notNull(),
	phone: text().notNull(),
	specializations: text().notNull(),
	experience: integer().notNull(),
	rating: real(),
	totalConsultations: integer("total_consultations").default(0),
	hourlyRate: integer("hourly_rate").notNull(),
	isApproved: integer("is_approved").default(false),
	bio: text(),
	photo: text(),
	isOnline: integer("is_online").default(false),
	createdAt: text("created_at").notNull(),
},
(table) => [
	uniqueIndex("astrologers_email_unique").on(table.email),
]);

export const bookings = sqliteTable("bookings", {
	id: integer().primaryKey({ autoIncrement: true }).notNull(),
	userId: integer("user_id").notNull().references(() => users.id),
	astrologerId: integer("astrologer_id").references(() => astrologers.id),
	bookingType: text("booking_type").notNull(),
	serviceType: text("service_type").notNull(),
	scheduledDate: text("scheduled_date").notNull(),
	scheduledTime: text("scheduled_time").notNull(),
	duration: integer().notNull(),
	amount: integer().notNull(),
	status: text().default("pending").notNull(),
	notes: text(),
	createdAt: text("created_at").notNull(),
});

export const chatMessages = sqliteTable("chat_messages", {
	id: integer().primaryKey({ autoIncrement: true }).notNull(),
	sessionId: integer("session_id").notNull().references(() => chatSessions.id),
	senderId: integer("sender_id").notNull(),
	senderType: text("sender_type").notNull(),
	messageType: text("message_type").default("text").notNull(),
	content: text(),
	fileUrl: text("file_url"),
	fileName: text("file_name"),
	fileSize: integer("file_size"),
	timestamp: text().notNull(),
	createdAt: text("created_at").notNull(),
});

export const chatSessions = sqliteTable("chat_sessions", {
	id: integer().primaryKey({ autoIncrement: true }).notNull(),
	userId: integer("user_id").notNull().references(() => users.id),
	astrologerId: integer("astrologer_id").references(() => astrologers.id),
	sessionType: text("session_type").notNull(),
	messages: text().notNull(),
	status: text().default("active").notNull(),
	startTime: text("start_time").notNull(),
	endTime: text("end_time"),
	createdAt: text("created_at").notNull(),
});

export const pandits = sqliteTable("pandits", {
	id: integer().primaryKey({ autoIncrement: true }).notNull(),
	name: text().notNull(),
	specialization: text().notNull(),
	experience: integer().notNull(),
	languages: text().notNull(),
	rating: real().default(4.5),
	pricePerHour: integer("price_per_hour").notNull(),
	location: text().notNull(),
	description: text(),
	imageUrl: text("image_url"),
	available: integer().default(true),
	createdAt: text("created_at").notNull(),
});

export const paymentVerifications = sqliteTable("payment_verifications", {
	id: integer().primaryKey({ autoIncrement: true }).notNull(),
	userId: integer("user_id").notNull().references(() => users.id),
	bookingId: integer("booking_id").references(() => bookings.id),
	subscriptionId: integer("subscription_id").references(() => subscriptions.id),
	amount: integer().notNull(),
	paymentMethod: text("payment_method").notNull(),
	payerName: text("payer_name").notNull(),
	bankName: text("bank_name"),
	accountNumber: text("account_number"),
	transactionId: text("transaction_id"),
	phoneNumber: text("phone_number").notNull(),
	status: text().default("pending").notNull(),
	adminNotes: text("admin_notes"),
	verifiedBy: integer("verified_by").references(() => users.id),
	verifiedAt: text("verified_at"),
	createdAt: text("created_at").notNull(),
	updatedAt: text("updated_at").notNull(),
});

export const payments = sqliteTable("payments", {
	id: integer().primaryKey({ autoIncrement: true }).notNull(),
	userId: integer("user_id").notNull().references(() => users.id),
	bookingId: integer("booking_id").references(() => bookings.id),
	subscriptionId: integer("subscription_id").references(() => subscriptions.id),
	amount: integer().notNull(),
	currency: text().default("INR").notNull(),
	razorpayOrderId: text("razorpay_order_id").notNull(),
	razorpayPaymentId: text("razorpay_payment_id"),
	razorpaySignature: text("razorpay_signature"),
	status: text().default("pending").notNull(),
	createdAt: text("created_at").notNull(),
});

export const subscriptions = sqliteTable("subscriptions", {
	id: integer().primaryKey({ autoIncrement: true }).notNull(),
	userId: integer("user_id").notNull().references(() => users.id),
	plan: text().notNull(),
	amount: integer().notNull(),
	startDate: text("start_date").notNull(),
	endDate: text("end_date").notNull(),
	razorpayOrderId: text("razorpay_order_id").notNull(),
	razorpayPaymentId: text("razorpay_payment_id"),
	status: text().default("pending").notNull(),
	createdAt: text("created_at").notNull(),
});

export const users = sqliteTable("users", {
	id: integer().primaryKey({ autoIncrement: true }).notNull(),
	email: text().notNull(),
	password: text().notNull(),
	name: text().notNull(),
	phone: text(),
	dateOfBirth: text("date_of_birth"),
	timeOfBirth: text("time_of_birth"),
	placeOfBirth: text("place_of_birth"),
	subscriptionPlan: text("subscription_plan").default("free").notNull(),
	subscriptionExpiry: text("subscription_expiry"),
	isAdmin: integer("is_admin").default(false).notNull(),
	canChatWithAstrologer: integer("can_chat_with_astrologer").default(false).notNull(),
	createdAt: text("created_at").notNull(),
	updatedAt: text("updated_at").notNull(),
},
(table) => [
	uniqueIndex("users_email_unique").on(table.email),
]);

