export const STAFF_ROLES = [
  { value: "housekeeping", label: "Housekeeping" },
  { value: "utility_cleaner", label: "Utility cleaner" },
  { value: "guard", label: "Guard" },
];
export const CHECKS = [
  { key: "uniform_ok", label: "Uniform clean, ironed, name badge" },
  { key: "hairnet_ok", label: "Hairnet / cap" },
  { key: "shoes_ok", label: "Safe shoes" },
  { key: "grooming_ok", label: "Grooming, nails, hands" },
] as const;
export const AREAS = ["Entrance", "Dining area", "Counter / service", "Kitchen", "Washroom", "Storage", "Dishwash area", "Exterior"];
