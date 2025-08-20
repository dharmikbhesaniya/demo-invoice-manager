import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseKey);

// Database Tables Structure

// CREATE TABLE invoices (
//   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
//   invoice_number VARCHAR NOT NULL UNIQUE,
//   company_name VARCHAR NOT NULL,
//   invoice_date DATE NOT NULL,
//   customer_name VARCHAR NOT NULL,
//   customer_address TEXT,
//   customer_email VARCHAR,
//   customer_phone VARCHAR,
//   items JSONB NOT NULL,
//   subtotal DECIMAL(10,2) NOT NULL,
//   tax_rate DECIMAL(5,2) DEFAULT 0,
//   tax_amount DECIMAL(10,2) DEFAULT 0,
//   total_amount DECIMAL(10,2) NOT NULL,
//   additional_notes TEXT,
//   terms_and_conditions TEXT,
//   type VARCHAR NOT NULL CHECK (type IN ('product_selling', 'product_purchase', 'employee_salary')),
//   template_id UUID REFERENCES invoice_templates(id),
//   status VARCHAR DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'paid', 'overdue', 'cancelled')),
//   due_date DATE,
//   currency VARCHAR DEFAULT 'USD',
//   payment_method VARCHAR,
//   created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
//   updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
//   user_id UUID REFERENCES auth.users(id)
// );

// CREATE TABLE invoice_templates (
//   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
//   name VARCHAR NOT NULL,
//   description TEXT,
//   html_content TEXT NOT NULL,
//   thumbnail_url VARCHAR,
//   is_default BOOLEAN DEFAULT false,
//   is_custom BOOLEAN DEFAULT true,
//   created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
//   updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
//   user_id UUID REFERENCES auth.users(id)
// );