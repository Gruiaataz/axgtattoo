export type Status = 'available' | 'booked' | 'unavailable' | 'pending';

export const STATUS_LABEL: Record<Status, string> = {
  available: 'Available',
  booked: 'Booked',
  unavailable: 'Unavailable',
  pending: 'Pending',
};

export const STATUS_STYLE: Record<Status | 'none', string> = {
  available: 'bg-emerald-500 text-black',
  booked: 'bg-red-600 text-white',
  unavailable: 'bg-neutral-600 text-white',
  pending: 'bg-yellow-400 text-black',
  none: 'bg-black text-neutral-500 border border-white/10',
};

export const CATEGORIES = ['Black & Grey', 'Realism', 'Fine Line', 'Custom Designs', 'Detailed Work'] as const;
export type Category = (typeof CATEGORIES)[number];

export type AvailabilityRow = {
  date: string;
  status: Status;
  client_name: string | null;
  appointment_time: string | null;
  notes: string | null;
};

export type GalleryImage = {
  id: string;
  title: string | null;
  category: Category;
  image_path: string;
  sort_order: number;
};

export type Inquiry = {
  id: string;
  created_at: string;
  full_name: string;
  email: string;
  instagram: string | null;
  description: string;
  preferred_date: string | null;
  placement: string | null;
  size: string | null;
  reference_path: string | null;
  status: 'new' | 'contacted' | 'archived';
};
