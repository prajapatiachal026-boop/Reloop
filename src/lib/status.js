const badgeStyles = {
  gray: "bg-muted text-muted-foreground",
  blue: "bg-[#e8f0f6] text-[#1f4a63]",
  green: "bg-[#e6f2e4] text-[#2c5b2f]",
  yellow: "bg-[#faf1d8] text-[#6d5210]",
  red: "bg-[#fbe7e4] text-[#8c2f22]",
  purple: "bg-[#efe9f6] text-[#513575]",
  pink: "bg-[#fbe9ef] text-[#7d2c46]",
};

export const bookingStatusTone = {
  Requested: "gray",
  "Partner Assigned": "blue",
  "Inspection Pending": "yellow",
  "Quote Sent": "purple",
  "Awaiting Customer Approval": "yellow",
  Approved: "green",
  "In Progress": "blue",
  Completed: "green",
  Cancelled: "red",
};

export const resaleStatusTone = {
  Submitted: "gray",
  "Under Review": "yellow",
  "Offer Sent": "purple",
  Accepted: "green",
  Rejected: "red",
  Completed: "green",
};

export const recyclingStatusTone = {
  "Request Submitted": "gray",
  "Collection Scheduled": "blue",
  Collected: "blue",
  "Received by Partner": "purple",
  Processing: "yellow",
  Completed: "green",
  Cancelled: "red",
};

export const partnerStatusTone = {
  Pending: "yellow",
  Approved: "green",
  Rejected: "red",
};

export const conditionTone = {
  Excellent: "green",
  Good: "blue",
  Fair: "yellow",
  Poor: "red",
};

export const toneClass = (tone) => badgeStyles[tone] || badgeStyles.gray;

export const bookingSteps = [
  "Requested",
  "Partner Assigned",
  "Inspection Pending",
  "Quote Sent",
  "Approved",
  "In Progress",
  "Completed",
];

export const recyclingSteps = [
  "Request Submitted",
  "Collection Scheduled",
  "Collected",
  "Received by Partner",
  "Processing",
  "Completed",
];