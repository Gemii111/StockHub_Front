import { pgTable, text, serial, integer, boolean, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const brokers = pgTable("brokers", {
  id: serial("id").primaryKey(),
  brokerId: text("broker_id"),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  age: integer("age"),
  gender: text("gender"),
  userName: text("user_name").notNull().unique(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  salt: text("salt").notNull(),
  country: text("country"),
  mobileNumber: text("mobile_number"),
  totalInvestment: real("total_investment").default(0),
});

export const stocks = pgTable("stocks", {
  id: serial("id").primaryKey(),
  symbol: text("symbol").notNull().unique(),
  companyName: text("company_name").notNull(),
  latest_price: real("latest_price").notNull(),
});

export const holdings = pgTable("holdings", {
  id: serial("id").primaryKey(),
  brokerId: integer("broker_id").references(() => brokers.id),
  company_name: text("company_name").notNull(),
  market: text("market").notNull(),
  stock_symbol: text("stock_symbol").notNull(),
  quantity: integer("quantity").notNull(),
  buying_price: real("buying_price").notNull(),
  latest_price: real("latest_price").notNull(),
  total_investment: real("total_investment").notNull(),
  current_value: real("current_value").notNull(),
  profit: real("profit").notNull(),
  profit_percent: real("profit_percent").notNull(),
  change: real("change").notNull(),
  change_percentage: real("change_percentage").notNull(),
  open: real("open").notNull(),
  close: real("close").notNull(),
  high: real("high").notNull(),
  low: real("low").notNull(),
  historical_high: real("historical_high").notNull(),
  historical_low: real("historical_low").notNull(),
  volume: real("volume").notNull(),
  turnover: real("turnover").notNull(),
  status: text("status").notNull(),
  last_updated: timestamp("last_updated").defaultNow(),
  pe_ratio: real("pe_ratio").notNull(),
  pb_ratio: real("pb_ratio").notNull(),
  eps: real("eps").notNull(),
  book: real("book").notNull(),
  market_cap: real("market_cap").notNull(),
  assets_growth: real("assets_growth").notNull(),
  par: real("par").notNull(),
  currency_subunit: text("currency_subunit").notNull(),
  exchange: text("exchange").notNull(),
  code: text("code").notNull(),
  frquarter: text("frquarter").notNull(),
  fryear: text("fryear").notNull(),
  frlast_update: timestamp("frlast_update").notNull(),
	historical_file_url: text("historical_file_url").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertBrokerSchema = createInsertSchema(brokers).omit({
  id: true,
});

export const insertStockSchema = createInsertSchema(stocks).omit({
  id: true,
});

export const insertHoldingSchema = createInsertSchema(holdings).omit({
  id: true,
  last_updated: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertBroker = z.infer<typeof insertBrokerSchema>;
export type Broker = typeof brokers.$inferSelect;
export type InsertStock = z.infer<typeof insertStockSchema>;
export type Stock = typeof stocks.$inferSelect;
export type InsertHolding = z.infer<typeof insertHoldingSchema>;
export type Holding = typeof holdings.$inferSelect;
