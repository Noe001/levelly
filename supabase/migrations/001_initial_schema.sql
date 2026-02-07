-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE,
  username TEXT UNIQUE,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  PRIMARY KEY (id)
);

-- Create assessments table
CREATE TABLE IF NOT EXISTS assessments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  overall_level INTEGER CHECK (overall_level >= 1 AND overall_level <= 100),
  technical_skills JSONB DEFAULT '{}',
  soft_skills JSONB DEFAULT '{}',
  knowledge_areas JSONB DEFAULT '{}',
  achievements JSONB DEFAULT '{}',
  growth_potential_1m INTEGER CHECK (growth_potential_1m >= 1 AND growth_potential_1m <= 100),
  growth_potential_1y INTEGER CHECK (growth_potential_1y >= 1 AND growth_potential_1y <= 100),
  recommendations TEXT[] DEFAULT '{}',
  market_position TEXT,
  strengths TEXT[] DEFAULT '{}',
  weaknesses TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create questions table
CREATE TABLE IF NOT EXISTS questions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  category TEXT NOT NULL,
  question_text TEXT NOT NULL,
  order_index INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Create user_responses table
CREATE TABLE IF NOT EXISTS user_responses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE NOT NULL,
  question_id UUID REFERENCES questions(id) ON DELETE CASCADE NOT NULL,
  response_text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_responses ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Check and create policy for viewing own assessments
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'assessments' AND policyname = 'Users can view own assessments'
  ) THEN
    CREATE POLICY "Users can view own assessments"
      ON assessments FOR SELECT
      USING (auth.uid() = user_id);
  END IF;
END
$$;

-- Check and create policy for inserting own assessments
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'assessments' AND policyname = 'Users can insert own assessments'
  ) THEN
    CREATE POLICY "Users can insert own assessments"
      ON assessments FOR INSERT
      WITH CHECK (auth.uid() = user_id);
  END IF;
END
$$;

-- Check and create policy for viewing all questions
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'questions' AND policyname = 'Users can view all questions'
  ) THEN
    CREATE POLICY "Users can view all questions"
      ON questions FOR SELECT
      TO authenticated
      USING (true);
  END IF;
END
$$;

-- Check and create policy for viewing own responses
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'user_responses' AND policyname = 'Users can view own responses'
  ) THEN
    CREATE POLICY "Users can view own responses"
      ON user_responses FOR SELECT
      USING (auth.uid() = user_id);
  END IF;
END
$$;

-- Check and create policy for inserting own responses
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'user_responses' AND policyname = 'Users can insert own responses'
  ) THEN
    CREATE POLICY "Users can insert own responses"
      ON user_responses FOR INSERT
      WITH CHECK (auth.uid() = user_id);
  END IF;
END
$$;

-- Create function to handle user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, full_name, avatar_url)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name', null);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Insert default questions
INSERT INTO questions (category, question_text, order_index) VALUES
  ('achievements', 'これまでに達成したことで最も誇りに思う成果は何ですか？具体的な数字や結果を含めて教えてください。', 1),
  ('achievements', '困難な課題を乗り越えた経験を教えてください。どのようなアプローチで解決しましたか？', 2),
  ('technical_skills', '現在持っている技術的なスキルや専門知識について、習熟度と共に教えてください。', 3),
  ('technical_skills', '最近学んだ新しい技術やツールは何ですか？どのように習得しましたか？', 4),
  ('soft_skills', 'チームでの役割やリーダーシップ経験について教えてください。', 5),
  ('soft_skills', 'コミュニケーションで意識していることや、対人関係で心がけていることは何ですか？', 6),
  ('knowledge', 'あなたの専門分野について、現在どのような知識を持っていますか？', 7),
  ('knowledge', '業界トレンドや最新の知見について、どのように情報収集していますか？', 8),
  ('thinking', '重要な決断を下す際の考え方や価値観を教えてください。', 9),
  ('thinking', '将来のキャリアビジョンや達成したい目標は何ですか？', 10);
