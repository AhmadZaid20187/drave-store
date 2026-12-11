// Shipping address rules, shared by the checkout form, the address book
// (browser) and the orders API / account actions (server).

// The 64 districts of Bangladesh
export const DISTRICTS = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola", "Bogura",
  "Brahmanbaria", "Chandpur", "Chapai Nawabganj", "Chattogram", "Chuadanga",
  "Cox's Bazar", "Cumilla", "Dhaka", "Dinajpur", "Faridpur", "Feni", "Gaibandha",
  "Gazipur", "Gopalganj", "Habiganj", "Jamalpur", "Jashore", "Jhalokati",
  "Jhenaidah", "Joypurhat", "Khagrachhari", "Khulna", "Kishoreganj", "Kurigram",
  "Kushtia", "Lakshmipur", "Lalmonirhat", "Madaripur", "Magura", "Manikganj",
  "Meherpur", "Moulvibazar", "Munshiganj", "Mymensingh", "Naogaon", "Narail",
  "Narayanganj", "Narsingdi", "Natore", "Netrokona", "Nilphamari", "Noakhali",
  "Pabna", "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari", "Rajshahi",
  "Rangamati", "Rangpur", "Satkhira", "Shariatpur", "Sherpur", "Sirajganj",
  "Sunamganj", "Sylhet", "Tangail", "Thakurgaon",
];

export const ADDRESS_FIELDS = ["fullName", "phone", "district", "area", "address"];

const LIMITS = { fullName: 60, area: 60, address: 200, note: 300 };
const BD_PHONE = /^01[3-9]\d{8}$/;

// "+880 1712-345678", "8801712345678" or "01712 345678" -> "01712345678"
export function normalizePhone(value) {
  let digits = String(value ?? "").replace(/[\s()-]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  if (digits.startsWith("880")) digits = digits.slice(2);
  return digits;
}

export function isValidPhone(value) {
  return BD_PHONE.test(normalizePhone(value));
}

const text = (value) => (typeof value === "string" ? value.trim() : "");

// Cleans an address from a form or request.
// Returns { address, errors }: errors is { field: message }, empty when valid.
export function parseAddress(raw) {
  const address = {
    fullName: text(raw?.fullName),
    phone: normalizePhone(raw?.phone),
    district: text(raw?.district),
    area: text(raw?.area),
    address: text(raw?.address),
  };
  const errors = {};

  if (!address.fullName) errors.fullName = "Please enter the full name.";
  else if (address.fullName.length > LIMITS.fullName) errors.fullName = "Name is too long.";

  if (!address.phone) errors.phone = "Please enter a phone number.";
  else if (!BD_PHONE.test(address.phone)) {
    errors.phone = "Use an 11-digit Bangladeshi number, like 01712345678.";
  }

  if (!DISTRICTS.includes(address.district)) errors.district = "Please choose a district.";

  if (!address.area) errors.area = "Please enter the area or thana.";
  else if (address.area.length > LIMITS.area) errors.area = "Area is too long.";

  if (!address.address) errors.address = "Please enter the full address.";
  else if (address.address.length > LIMITS.address) errors.address = "Address is too long.";

  return { address, errors };
}

// Optional delivery note
export function parseNote(raw) {
  const note = text(raw);
  return note.length > LIMITS.note ? { note, error: "Note is too long (300 characters max)." } : { note, error: null };
}

// Same place and person? Used to avoid saving duplicate addresses.
export function sameAddress(a, b) {
  return ADDRESS_FIELDS.every((field) => (a?.[field] ?? "") === (b?.[field] ?? ""));
}
