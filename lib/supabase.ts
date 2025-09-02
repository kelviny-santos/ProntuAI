import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jxrabjgomqjzsxvblunx.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp4cmFiamdvbXFqenN4dmJsdW54Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY4MjA1ODMsImV4cCI6MjA3MjM5NjU4M30.CBQkiwC8uXFLvQcs4viQR9Tjs-Y2cRGPK6NGxaF4-qQ';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);