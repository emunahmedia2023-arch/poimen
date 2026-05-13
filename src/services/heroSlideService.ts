import { supabase } from "./supabaseClient";

export type HeroSlideStatus = "draft" | "published";

export type HeroSlideRow = {
  id: string;
  title: string;
  eyebrow: string;
  description: string;
  image_url: string;
  button_label: string;
  button_link: string;
  display_order: number;
  status: HeroSlideStatus;
  created_at: string;
};

export type HeroSlideInput = {
  title: string;
  eyebrow: string;
  description: string;
  image_url: string;
  button_label: string;
  button_link: string;
  display_order: number;
  status: HeroSlideStatus;
};

export async function fetchHeroSlides() {
  const { data, error } = await supabase
    .from("hero_slides")
    .select("*")
    .eq("status", "published")
    .order("display_order", { ascending: true });

  if (error) throw new Error(error.message);

  return data as HeroSlideRow[];
}

export async function fetchAdminHeroSlides() {
  const { data, error } = await supabase
    .from("hero_slides")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) throw new Error(error.message);

  return data as HeroSlideRow[];
}

export async function createHeroSlide(input: HeroSlideInput) {
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    throw new Error("Please login as admin before adding slides.");
  }

  const { data, error } = await supabase
    .from("hero_slides")
    .insert({
      ...input,
      created_by: userData.user.id,
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data as HeroSlideRow;
}

export async function updateHeroSlide(slideId: string, input: HeroSlideInput) {
  const { data, error } = await supabase
    .from("hero_slides")
    .update({
      ...input,
      updated_at: new Date().toISOString(),
    })
    .eq("id", slideId)
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data as HeroSlideRow;
}

export async function deleteHeroSlide(slideId: string) {
  const { error } = await supabase
    .from("hero_slides")
    .delete()
    .eq("id", slideId);

  if (error) throw new Error(error.message);
}