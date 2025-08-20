import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.SUPABASE_URL || "https://gbninbhyxtlrfscmatkx.supabase.co";
const supabaseKey =
  process.env.SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdibmluYmh5eHRscmZzY21hdGt4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU2ODU2NTgsImV4cCI6MjA3MTI2MTY1OH0.2myIR4FKHo8B-tJhYiTx4MbU3lYcbc39Und69pScxvs";

if (!supabaseUrl || !supabaseKey || supabaseUrl === "your-supabase-url") {
  console.error("Missing Supabase configuration. Please check your .env file.");
}

export const supabase = createClient(supabaseUrl, supabaseKey);

export const useSupabase = () => {
  return {
    supabase,

    async uploadFile(bucket: string, filePath: string, file: File) {
      try {
        // Ensure we have a session (optional if using public policies)
        const {
          data: { session },
        } = await supabase.auth.getSession();

        const { data, error } = await supabase.storage
          .from(bucket)
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
          });

        if (error) {
          console.error("Upload error:", error);
          throw error;
        }

        return data;
      } catch (error) {
        console.error("Upload failed:", error);
        throw error;
      }
    },

    getPublicUrl(bucket: string, filePath: string) {
      const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);

      return data.publicUrl;
    },
  };
};
