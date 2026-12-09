const SUPABASE_URL = "https://yblvhqhwhpclfdrqpwua.supabase.co";

const SUPABASE_KEY = "sb_publishable_3GijHZPufkMuCZHYoqUbMg_H3yUFlYk";

const { createClient } = window.supabase;

window.disciplineSupabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("DISCIPLINE Supabase connected successfully!");
