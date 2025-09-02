-- Adicionar campos para agendamento na tabela appointments
ALTER TABLE public.appointments 
ADD COLUMN IF NOT EXISTS scheduled_date timestamp with time zone,
ADD COLUMN IF NOT EXISTS duration_minutes integer DEFAULT 60,
ADD COLUMN IF NOT EXISTS appointment_type text DEFAULT 'consultation',
ADD COLUMN IF NOT EXISTS notes text;

-- Atualizar constraint de status para incluir 'scheduled'
ALTER TABLE public.appointments 
DROP CONSTRAINT IF EXISTS appointments_status_check;

ALTER TABLE public.appointments 
ADD CONSTRAINT appointments_status_check 
CHECK (status = ANY (ARRAY['scheduled'::text, 'in_progress'::text, 'finished'::text, 'canceled'::text]));

-- Índice para melhorar performance de consultas por data agendada
CREATE INDEX IF NOT EXISTS idx_appointments_scheduled_date 
ON public.appointments(scheduled_date);

-- Índice para consultas por médico e data
CREATE INDEX IF NOT EXISTS idx_appointments_doctor_scheduled 
ON public.appointments(doctor_id, scheduled_date);
