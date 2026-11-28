/**
 * ------------------------------------------------------------------
 *  BARBERS — SAMPLE PROFILES. Replace names, photos and specialties
 *  with the real team before launch.
 * ------------------------------------------------------------------
 *  IMPORTANT: every `id` must also exist in the `public.barbers` table
 *  in Supabase (see supabase/schema.sql), otherwise online bookings for
 *  that barber are rejected. Never change an id once bookings exist.
 */
import { unsplash, type Photo } from "./images";

export interface Barber {
  id: string;
  name: string;
  role: string;
  bio: string;
  specialties: string[];
  years: number;
  photo: Photo;
}

export const team: Barber[] = [
  {
    id: "ahmed",
    name: "Ahmed",
    role: "Head barber",
    bio: "Sets the standard on the floor. Reads a head of hair before he picks up the clippers.",
    specialties: ["Skin fades", "Textured crops", "Consultations"],
    years: 10,
    photo: unsplash("photo-1500648767791-00dcc994a43e", "Portrait of Ahmed, head barber", 4 / 5),
  },
  {
    id: "mahmoud",
    name: "Mahmoud",
    role: "Beard specialist",
    bio: "Razor work, hot towels and beard shapes that still look right two weeks later.",
    specialties: ["Beard sculpting", "Straight-razor shaves", "Line-ups"],
    years: 8,
    photo: unsplash("photo-1506794778202-cad84cf45f1d", "Portrait of Mahmoud, beard specialist", 4 / 5),
  },
  {
    id: "omar",
    name: "Omar",
    role: "Colour & treatments",
    bio: "Handles CHI, L'Oréal and Olaplex work, from grey blending to full silver.",
    specialties: ["Silver colour", "Grey blending", "Repair treatments"],
    years: 6,
    photo: unsplash("photo-1507003211169-0a1dd7228f2d", "Portrait of Omar, colour specialist", 4 / 5),
  },
  {
    id: "youssef",
    name: "Youssef",
    role: "Skin & care",
    bio: "Runs the skin room: Hydrafacial, Oxygeno peels, manicure and pedicure.",
    specialties: ["Hydrafacial", "Oxygeno peels", "Manicure & pedicure"],
    years: 5,
    photo: unsplash("photo-1472099645785-5658abf4ff4e", "Portrait of Youssef, skin care specialist", 4 / 5),
  },
];

export const findBarber = (id: string | null | undefined) => (id ? team.find((b) => b.id === id) : undefined);
