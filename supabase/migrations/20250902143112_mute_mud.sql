-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.users (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    email text NOT NULL UNIQUE,
    name text NOT NULL,
    crm text,
    specialty text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT users_pkey PRIMARY KEY (id)
);

CREATE TABLE public.patients (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    doctor_id uuid NOT NULL,
    name text NOT NULL,
    cpf text UNIQUE,
    date_of_birth date,
    sex text CHECK (sex = ANY (ARRAY['M'::text, 'F'::text, 'O'::text])),
    phone text,
    height_cm numeric,
    weight_kg numeric,
    allergies text[],
    medications_in_use jsonb,
    chronic_conditions jsonb,
    family_history text,
    last_blood_pressure text,
    last_heart_rate integer,
    previous_surgeries text,
    lifestyle_habits text,
    observations text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT patients_pkey PRIMARY KEY (id),
    CONSTRAINT patients_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.users(id)
);

-- Renamed from 'consultas' to 'appointments'
CREATE TABLE public.appointments (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    doctor_id uuid NOT NULL,
    patient_id uuid NOT NULL,
    appointment_date timestamp with time zone NOT NULL, -- ADJUSTED: Removed DEFAULT now() and added NOT NULL
    status text DEFAULT 'in_progress'::text CHECK (status = ANY (ARRAY['in_progress'::text, 'finished'::text, 'canceled'::text])),
    recording_duration_sec integer DEFAULT 0,
    audio_file_url text,
    observations text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT appointments_pkey PRIMARY KEY (id),
    CONSTRAINT appointments_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES public.users(id),
    CONSTRAINT appointments_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id)
);

CREATE TABLE public.anamnesis_data (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    appointment_id uuid NOT NULL,
    category text NOT NULL CHECK (category = ANY (ARRAY['identification'::text, 'chief_complaint'::text, 'hpi'::text, 'past_medical_history'::text, 'family_history'::text, 'social_history'::text, 'medications'::text, 'allergies'::text, 'physical_exam'::text, 'hypotheses'::text, 'conduct'::text])),
    content text,
    status text DEFAULT 'pending'::text CHECK (status = ANY (ARRAY['pending'::text, 'confirmed'::text, 'review'::text])),
    confidence numeric DEFAULT 0.00,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT anamnesis_data_pkey PRIMARY KEY (id),
    CONSTRAINT anamnesis_data_appointment_id_fkey FOREIGN KEY (appointment_id) REFERENCES public.appointments(id)
);