import type { CollectionConfig } from "payload";
import { isStudioPayloadOperator } from "../access/index.ts";
import { PAYLOAD_GROUPS } from "../admin/groups.ts";

export const BOOKING_STATUSES = [
  "requested",
  "pending_confirmation",
  "confirmed",
  "failed",
  "cancelled",
  "rescheduled",
  "attended",
  "no_show",
] as const;

export const SalesMeetingBookings: CollectionConfig = {
  slug: "sales-meeting-bookings",
  labels: { singular: "Sales Meeting Booking", plural: "Sales Meeting Bookings" },
  defaultSort: "-createdAt",
  lockDocuments: false,
  admin: {
    useAsTitle: "staffVisibleSummary",
    defaultColumns: [
      "status",
      "companyName",
      "slotStart",
      "providerMode",
      "requestedByStaffUser",
    ],
    group: PAYLOAD_GROUPS.kxdOs,
    description:
      "Founder discovery bookings from staff. Never expose private calendar event bodies to staff.",
  },
  access: {
    read: ({ req: { user } }) => isStudioPayloadOperator(user),
    create: ({ req: { user } }) => isStudioPayloadOperator(user),
    update: ({ req: { user } }) => isStudioPayloadOperator(user),
    delete: ({ req: { user } }) => isStudioPayloadOperator(user),
  },
  fields: [
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "requested",
      options: BOOKING_STATUSES.map((value) => ({ label: value, value })),
      admin: { position: "sidebar" },
    },
    {
      name: "providerMode",
      type: "select",
      required: true,
      defaultValue: "simulated",
      options: [
        { label: "Simulated", value: "simulated" },
        { label: "Test provider", value: "test" },
        { label: "Live Google Calendar", value: "live" },
      ],
      admin: { position: "sidebar" },
    },
    {
      name: "idempotencyKey",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: { readOnly: true },
    },
    {
      name: "lead",
      type: "relationship",
      relationTo: "sales-leads",
      required: true,
      admin: { position: "sidebar" },
    },
    {
      name: "requestedByStaffUser",
      type: "relationship",
      relationTo: "users",
      admin: { position: "sidebar", readOnly: true },
    },
    {
      name: "organizationId",
      type: "number",
      admin: { position: "sidebar", readOnly: true },
    },
    { name: "prospectEmail", type: "email", required: true },
    { name: "prospectName", type: "text", required: true },
    { name: "companyName", type: "text", required: true },
    {
      name: "meetingType",
      type: "select",
      defaultValue: "discovery",
      options: [{ label: "Discovery", value: "discovery" }],
    },
    {
      name: "durationMinutes",
      type: "number",
      required: true,
      defaultValue: 30,
    },
    { name: "slotStart", type: "date", required: true, admin: { date: { pickerAppearance: "dayAndTime" } } },
    { name: "slotEnd", type: "date", required: true, admin: { date: { pickerAppearance: "dayAndTime" } } },
    { name: "timezone", type: "text", defaultValue: "America/Los_Angeles" },
    { name: "bufferMinutesBefore", type: "number", defaultValue: 15 },
    { name: "bufferMinutesAfter", type: "number", defaultValue: 15 },
    { name: "notes", type: "textarea" },
    {
      name: "googleCalendarEventId",
      type: "text",
      admin: { readOnly: true, description: "Provider event id when live booking succeeds." },
    },
    {
      name: "meetLink",
      type: "text",
      admin: { readOnly: true },
    },
    {
      name: "providerErrorCode",
      type: "text",
      admin: { readOnly: true },
    },
    {
      name: "providerErrorMessage",
      type: "textarea",
      admin: { readOnly: true },
    },
    {
      name: "previousBooking",
      type: "relationship",
      relationTo: "sales-meeting-bookings",
      admin: { position: "sidebar" },
    },
    {
      name: "staffVisibleSummary",
      type: "text",
      required: true,
      admin: {
        description: "Safe summary shown to staff (no private calendar details).",
      },
    },
    { name: "attendedAt", type: "date", admin: { readOnly: true } },
    { name: "cancelledAt", type: "date", admin: { readOnly: true } },
  ],
};