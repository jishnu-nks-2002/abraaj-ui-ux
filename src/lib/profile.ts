import { read, write } from "@/lib/storage";

/* ================================================================== */
/* Customer profile (name, mobile, email, address)                      */
/* ================================================================== */
/*
 * Stored in localStorage until a backend exists. Screens only talk to
 * `profileApi`, so later only these bodies change:
 *   - get()  -> GET /me
 *   - save() -> PATCH /me
 * The key starts with "abraaj." so "Delete account" also removes it.
 */

export type Profile = {
  name: string;
  phone: string;
  email: string;
  address: string;
};

const PROFILE_KEY = "abraaj.profile.v1";

export const DEFAULT_PROFILE: Profile = {
  name: "Ahmed H.",
  phone: "+971 50 123 4567",
  email: "ahmed@example.com",
  address: "Al Barsha 2, Dubai",
};

export type ProfileErrors = Partial<Record<keyof Profile, string>>;

/** Returns one message per invalid field; an empty object means the profile can be saved. */
export function validateProfile(p: Profile): ProfileErrors {
  const errors: ProfileErrors = {};
  if (p.name.trim().length < 2) errors.name = "Please enter your name.";
  const digits = p.phone.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) errors.phone = "Please enter a valid mobile number.";
  if (p.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim()))
    errors.email = "Please enter a valid email address.";
  if (p.address.trim().length < 3) errors.address = "Please enter your delivery address.";
  return errors;
}

/** First letters of the first two words, e.g. "Ahmed Hassan" -> "AH". */
export function profileInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((w) => w[0]!.toUpperCase());
  return letters.join("") || "?";
}

export const profileApi = {
  get(): Profile {
    return { ...DEFAULT_PROFILE, ...(read<Partial<Profile>>(PROFILE_KEY) ?? {}) };
  },

  save(p: Profile): Profile {
    const clean: Profile = {
      name: p.name.trim(),
      phone: p.phone.trim(),
      email: p.email.trim(),
      address: p.address.trim(),
    };
    write(PROFILE_KEY, clean);
    return clean;
  },
};
