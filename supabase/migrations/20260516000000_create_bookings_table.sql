-- Create the bookings table
CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    service TEXT,
    booking_date DATE,
    booking_time TIME,
    symptoms TEXT,
    source TEXT DEFAULT 'web',
    language TEXT,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Allow anonymous users to insert bookings (since it's a public form/chatbot)
CREATE POLICY "Allow public inserts on bookings" 
ON public.bookings FOR INSERT 
TO anon 
WITH CHECK (true);

-- Optional: Allow public to select their own bookings if needed, 
-- but for now, we just need a policy to allow edge functions (service role) to select.
-- Service role bypasses RLS, so no explicit select policy needed for the edge functions.
