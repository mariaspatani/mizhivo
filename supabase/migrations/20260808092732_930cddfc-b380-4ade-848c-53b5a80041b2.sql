-- ROLES
CREATE TYPE public.app_role AS ENUM ('student','parent','teacher');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY,
  full_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT, INSERT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE POLICY "own roles read" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "own roles insert" ON public.user_roles FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

-- STUDENT PROFILE
CREATE TABLE public.student_profiles (
  user_id uuid PRIMARY KEY,
  age int,
  preferred_language text NOT NULL DEFAULT 'en',
  support_needs text[] NOT NULL DEFAULT '{}',
  learning_preferences text[] NOT NULL DEFAULT '{}',
  interests text[] NOT NULL DEFAULT '{}',
  connection_code text NOT NULL UNIQUE,
  onboarded boolean NOT NULL DEFAULT false,
  accessibility jsonb NOT NULL DEFAULT '{}'::jsonb,
  streak_days int NOT NULL DEFAULT 0,
  last_active_date date,
  stars int NOT NULL DEFAULT 0,
  rainbow_points int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.student_profiles TO authenticated;
GRANT ALL ON public.student_profiles TO service_role;
ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.parent_profiles (
  user_id uuid PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.parent_profiles TO authenticated;
GRANT ALL ON public.parent_profiles TO service_role;
ALTER TABLE public.parent_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own parent profile" ON public.parent_profiles FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE TABLE public.teacher_profiles (
  user_id uuid PRIMARY KEY,
  institution text NOT NULL DEFAULT '',
  teacher_code text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.teacher_profiles TO authenticated;
GRANT ALL ON public.teacher_profiles TO service_role;
ALTER TABLE public.teacher_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own teacher profile" ON public.teacher_profiles FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- FAMILY CONNECTIONS
CREATE TABLE public.family_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid NOT NULL,
  student_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  responded_at timestamptz,
  UNIQUE (parent_id, student_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.family_connections TO authenticated;
GRANT ALL ON public.family_connections TO service_role;
ALTER TABLE public.family_connections ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_parent_of(_student_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.family_connections
    WHERE parent_id = auth.uid() AND student_id = _student_id AND status = 'accepted'
  );
$$;

CREATE POLICY "connections visible to both" ON public.family_connections FOR SELECT TO authenticated
  USING (parent_id = auth.uid() OR student_id = auth.uid());
CREATE POLICY "parent creates request" ON public.family_connections FOR INSERT TO authenticated
  WITH CHECK (parent_id = auth.uid());
CREATE POLICY "student responds" ON public.family_connections FOR UPDATE TO authenticated
  USING (student_id = auth.uid()) WITH CHECK (student_id = auth.uid());
CREATE POLICY "either deletes" ON public.family_connections FOR DELETE TO authenticated
  USING (parent_id = auth.uid() OR student_id = auth.uid());

-- profile / student profile policies (need is_parent_of)
CREATE POLICY "own profile read" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_parent_of(id));
CREATE POLICY "own profile insert" ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = auth.uid());
CREATE POLICY "own profile update" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE POLICY "student profile read" ON public.student_profiles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_parent_of(user_id));
CREATE POLICY "student profile insert" ON public.student_profiles FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "student profile update" ON public.student_profiles FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- code lookup (returns student id without exposing rows)
CREATE OR REPLACE FUNCTION public.find_student_by_code(_code text)
RETURNS TABLE (student_id uuid, full_name text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT sp.user_id, p.full_name
  FROM public.student_profiles sp
  JOIN public.profiles p ON p.id = sp.user_id
  WHERE upper(sp.connection_code) = upper(_code)
  LIMIT 1;
$$;
GRANT EXECUTE ON FUNCTION public.find_student_by_code(text) TO authenticated;

-- CONTENT CATALOG (public read)
CREATE TABLE public.study_materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  category text NOT NULL,
  title text NOT NULL,
  title_ml text NOT NULL DEFAULT '',
  description text NOT NULL,
  difficulty text NOT NULL DEFAULT 'easy',
  minutes int NOT NULL DEFAULT 5,
  emoji text NOT NULL DEFAULT '📖',
  content jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.study_materials TO authenticated, anon;
GRANT ALL ON public.study_materials TO service_role;
ALTER TABLE public.study_materials ENABLE ROW LEVEL SECURITY;
CREATE POLICY "materials are public" ON public.study_materials FOR SELECT USING (true);

CREATE TABLE public.activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  kind text NOT NULL,
  category text NOT NULL,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  emoji text NOT NULL DEFAULT '🎯',
  difficulty int NOT NULL DEFAULT 1,
  questions jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.activities TO authenticated, anon;
GRANT ALL ON public.activities TO service_role;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "activities are public" ON public.activities FOR SELECT USING (true);

CREATE TABLE public.assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  category text NOT NULL,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  emoji text NOT NULL DEFAULT '📝',
  questions jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.assessments TO authenticated, anon;
GRANT ALL ON public.assessments TO service_role;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "assessments are public" ON public.assessments FOR SELECT USING (true);

-- STUDENT DATA
CREATE TABLE public.practice_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL,
  activity_slug text NOT NULL,
  activity_title text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'general',
  score int NOT NULL DEFAULT 0,
  total int NOT NULL DEFAULT 0,
  accuracy int NOT NULL DEFAULT 0,
  duration_seconds int NOT NULL DEFAULT 0,
  attempts int NOT NULL DEFAULT 1,
  difficulty int NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.practice_results TO authenticated;
GRANT ALL ON public.practice_results TO service_role;
ALTER TABLE public.practice_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "practice read" ON public.practice_results FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_parent_of(student_id));
CREATE POLICY "practice insert" ON public.practice_results FOR INSERT TO authenticated WITH CHECK (student_id = auth.uid());

CREATE TABLE public.assessment_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL,
  assessment_slug text NOT NULL,
  category text NOT NULL,
  title text NOT NULL DEFAULT '',
  score int NOT NULL DEFAULT 0,
  total int NOT NULL DEFAULT 0,
  percent int NOT NULL DEFAULT 0,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.assessment_results TO authenticated;
GRANT ALL ON public.assessment_results TO service_role;
ALTER TABLE public.assessment_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "assessment result read" ON public.assessment_results FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_parent_of(student_id));
CREATE POLICY "assessment result insert" ON public.assessment_results FOR INSERT TO authenticated WITH CHECK (student_id = auth.uid());

CREATE TABLE public.pronunciation_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL,
  target_word text NOT NULL,
  heard_text text NOT NULL DEFAULT '',
  match_percent int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.pronunciation_attempts TO authenticated;
GRANT ALL ON public.pronunciation_attempts TO service_role;
ALTER TABLE public.pronunciation_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "pron read" ON public.pronunciation_attempts FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_parent_of(student_id));
CREATE POLICY "pron insert" ON public.pronunciation_attempts FOR INSERT TO authenticated WITH CHECK (student_id = auth.uid());

CREATE TABLE public.achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL,
  code text NOT NULL,
  title text NOT NULL,
  emoji text NOT NULL DEFAULT '🏆',
  unlocked_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (student_id, code)
);
GRANT SELECT, INSERT ON public.achievements TO authenticated;
GRANT ALL ON public.achievements TO service_role;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "achievement read" ON public.achievements FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_parent_of(student_id));
CREATE POLICY "achievement insert" ON public.achievements FOR INSERT TO authenticated WITH CHECK (student_id = auth.uid());

CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  kind text NOT NULL DEFAULT 'info',
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "notif read" ON public.notifications FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "notif insert" ON public.notifications FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() OR public.is_parent_of(user_id) OR EXISTS (
    SELECT 1 FROM public.family_connections fc WHERE fc.student_id = auth.uid() AND fc.parent_id = user_id
  ));
CREATE POLICY "notif update" ON public.notifications FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL,
  recipient_id uuid NOT NULL,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.messages TO authenticated;
GRANT ALL ON public.messages TO service_role;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "message read" ON public.messages FOR SELECT TO authenticated
  USING (sender_id = auth.uid() OR recipient_id = auth.uid());
CREATE POLICY "message insert" ON public.messages FOR INSERT TO authenticated WITH CHECK (sender_id = auth.uid());

CREATE TABLE public.learning_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL,
  created_by uuid NOT NULL,
  title text NOT NULL,
  target text NOT NULL DEFAULT '',
  done boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.learning_goals TO authenticated;
GRANT ALL ON public.learning_goals TO service_role;
ALTER TABLE public.learning_goals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "goal read" ON public.learning_goals FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR public.is_parent_of(student_id));
CREATE POLICY "goal insert" ON public.learning_goals FOR INSERT TO authenticated
  WITH CHECK (created_by = auth.uid() AND (student_id = auth.uid() OR public.is_parent_of(student_id)));
CREATE POLICY "goal update" ON public.learning_goals FOR UPDATE TO authenticated
  USING (student_id = auth.uid() OR public.is_parent_of(student_id))
  WITH CHECK (student_id = auth.uid() OR public.is_parent_of(student_id));

CREATE TABLE public.assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL,
  assigned_by uuid NOT NULL,
  kind text NOT NULL DEFAULT 'activity',
  ref_slug text NOT NULL,
  title text NOT NULL,
  note text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.assignments TO authenticated;
GRANT ALL ON public.assignments TO service_role;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "assignment read" ON public.assignments FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR assigned_by = auth.uid() OR public.is_parent_of(student_id));
CREATE POLICY "assignment insert" ON public.assignments FOR INSERT TO authenticated
  WITH CHECK (assigned_by = auth.uid() AND (public.is_parent_of(student_id) OR public.has_role(auth.uid(),'teacher')));
CREATE POLICY "assignment update" ON public.assignments FOR UPDATE TO authenticated
  USING (student_id = auth.uid() OR assigned_by = auth.uid())
  WITH CHECK (student_id = auth.uid() OR assigned_by = auth.uid());

CREATE TABLE public.feature_interest (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  feature text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, feature)
);
GRANT SELECT, INSERT ON public.feature_interest TO authenticated;
GRANT ALL ON public.feature_interest TO service_role;
ALTER TABLE public.feature_interest ENABLE ROW LEVEL SECURITY;
CREATE POLICY "interest own" ON public.feature_interest FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "interest insert" ON public.feature_interest FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

CREATE TABLE public.ai_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  channel text NOT NULL DEFAULT 'student',
  role text NOT NULL,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.ai_conversations TO authenticated;
GRANT ALL ON public.ai_conversations TO service_role;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ai own read" ON public.ai_conversations FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "ai own insert" ON public.ai_conversations FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "ai own delete" ON public.ai_conversations FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid NOT NULL,
  name text NOT NULL,
  subject text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.classes TO authenticated;
GRANT ALL ON public.classes TO service_role;
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "class own" ON public.classes FOR ALL TO authenticated USING (teacher_id = auth.uid()) WITH CHECK (teacher_id = auth.uid());

-- SEED CONTENT
INSERT INTO public.study_materials (slug, category, title, title_ml, description, difficulty, minutes, emoji, content) VALUES
('abc-adventure','Reading','ABC Adventure','എ ബി സി സാഹസികത','Meet every letter with a friendly picture and sound.','easy',6,'🔤','[{"word":"Apple","ml":"ആപ്പിൾ","emoji":"🍎"},{"word":"Ball","ml":"പന്ത്","emoji":"⚽"},{"word":"Cat","ml":"പൂച്ച","emoji":"🐱"},{"word":"Dog","ml":"നായ","emoji":"🐶"}]'),
('first-words','Language','My First Words','എന്റെ ആദ്യ വാക്കുകൾ','Everyday words in English with Malayalam meaning.','easy',8,'🔤','[{"word":"Sun","ml":"സൂര്യൻ","emoji":"☀️"},{"word":"House","ml":"വീട്","emoji":"🏠"},{"word":"Water","ml":"വെള്ളം","emoji":"💧"},{"word":"Tree","ml":"മരം","emoji":"🌳"}]'),
('count-to-ten','Mathematics','Count to Ten','പത്ത് വരെ എണ്ണാം','Numbers with claps, dots and gentle counting songs.','easy',7,'🔢','[{"word":"One","ml":"ഒന്ന്","emoji":"1️⃣"},{"word":"Two","ml":"രണ്ട്","emoji":"2️⃣"},{"word":"Three","ml":"മൂന്ന്","emoji":"3️⃣"}]'),
('memory-garden','Memory','Memory Garden','ഓർമ്മത്തോട്ടം','Remember which flower was hiding where.','medium',6,'🧠','[{"word":"Rose","ml":"റോസ്","emoji":"🌹"},{"word":"Leaf","ml":"ഇല","emoji":"🍃"}]'),
('focus-forest','Attention','Focus Forest','ശ്രദ്ധക്കാട്','Spot the odd animal out — calm, slow and quiet.','medium',5,'🎯','[{"word":"Owl","ml":"മൂങ്ങ","emoji":"🦉"},{"word":"Fox","ml":"കുറുക്കൻ","emoji":"🦊"}]'),
('feelings-friends','Communication','Feelings and Friends','വികാരങ്ങളും കൂട്ടുകാരും','Name feelings and practice kind sentences.','easy',6,'💬','[{"word":"Happy","ml":"സന്തോഷം","emoji":"😊"},{"word":"Sad","ml":"സങ്കടം","emoji":"😢"},{"word":"Calm","ml":"ശാന്തം","emoji":"😌"}]'),
('colour-studio','Creative Learning','Colour Studio','വർണ്ണശാല','Mix colours and shapes into happy pictures.','easy',9,'🎨','[{"word":"Red","ml":"ചുവപ്പ്","emoji":"🔴"},{"word":"Blue","ml":"നീല","emoji":"🔵"},{"word":"Circle","ml":"വൃത്തം","emoji":"⭕"}]'),
('our-world','General Knowledge','Our Big World','നമ്മുടെ ലോകം','Animals, weather and places around us.','medium',10,'🌎','[{"word":"Rain","ml":"മഴ","emoji":"🌧️"},{"word":"Bus","ml":"ബസ്","emoji":"🚌"}]');

INSERT INTO public.activities (slug, kind, category, title, description, emoji, difficulty, questions) VALUES
('word-matching','choice','Language','Word Matching','Match the word to the right picture.','🔤',1,'[{"q":"Which word starts with B?","ml":"B യിൽ തുടങ്ങുന്ന വാക്ക് ഏത്?","options":["Ball ⚽","Cat 🐱","Sun ☀️"],"answer":0,"hint":"Listen for the buh sound."},{"q":"Which one is a fruit?","ml":"ഏതാണ് പഴം?","options":["Apple 🍎","Chair 🪑","Bus 🚌"],"answer":0,"hint":"You can eat it!"},{"q":"Dog means?","ml":"Dog എന്നാൽ?","options":["നായ","പൂച്ച","പക്ഷി"],"answer":0,"hint":"It says woof woof."}]'),
('reading-practice','choice','Reading','Reading Practice','Read a tiny sentence and answer.','📖',1,'[{"q":"\"This is a cat.\" What is it?","ml":"ഇത് ഒരു പൂച്ചയാണ്.","options":["A cat 🐱","A car 🚗","A cup ☕"],"answer":0,"hint":"Look at the word cat."},{"q":"\"The sun is hot.\" The sun is...","ml":"സൂര്യൻ ചൂടാണ്.","options":["Hot ☀️","Cold ❄️","Wet 💧"],"answer":0,"hint":"Hot means ചൂട്."}]'),
('number-practice','choice','Mathematics','Number Practice','Count and choose the answer.','🔢',1,'[{"q":"How many apples? 🍎🍎🍎","ml":"എത്ര ആപ്പിൾ?","options":["2","3","5"],"answer":1,"hint":"Point and count slowly."},{"q":"2 + 1 = ?","ml":"2 + 1 = ?","options":["3","4","1"],"answer":0,"hint":"Count one more after two."}]'),
('memory-game','choice','Memory','Memory Game','Remember what you saw.','🧩',1,'[{"q":"Which animal was first: 🐶 🐱 🐰 ?","ml":"ആദ്യം വന്ന മൃഗം?","options":["🐶","🐱","🐰"],"answer":0,"hint":"The dog came first."},{"q":"Which fruit did we learn today?","ml":"ഇന്ന് പഠിച്ച പഴം?","options":["Apple 🍎","Mango 🥭","Grapes 🍇"],"answer":0,"hint":"A for Apple."}]'),
('colors-shapes','choice','Creative Learning','Colors and Shapes','Find the colour and the shape.','🎨',1,'[{"q":"Which one is a circle?","ml":"ഏതാണ് വൃത്തം?","options":["⭕","🔺","🟥"],"answer":0,"hint":"Round like the sun."},{"q":"What colour is 🔵 ?","ml":"🔵 ഏത് നിറം?","options":["Blue","Red","Green"],"answer":0,"hint":"Like the sky."}]'),
('emotion-recognition','choice','Communication','Emotion Recognition','Name the feeling on the face.','😊',1,'[{"q":"How does 😊 feel?","ml":"😊 എങ്ങനെ തോന്നുന്നു?","options":["Happy","Angry","Sad"],"answer":0,"hint":"The mouth is smiling."},{"q":"How does 😢 feel?","ml":"😢 എങ്ങനെ തോന്നുന്നു?","options":["Sad","Happy","Sleepy"],"answer":0,"hint":"There are tears."}]'),
('focus-activity','choice','Attention','Focus Activities','Spot the one that is different.','🎯',1,'[{"q":"Which is different? 🍎 🍎 🍌 🍎","ml":"വ്യത്യസ്തമായത് ഏത്?","options":["🍌","🍎","None"],"answer":0,"hint":"Look at the colour."},{"q":"Which is different? 🔵 🔵 🔵 🔴","ml":"വ്യത്യസ്തമായത് ഏത്?","options":["🔴","🔵","All same"],"answer":0,"hint":"One is red."}]');

INSERT INTO public.assessments (slug, category, title, description, emoji, questions) VALUES
('reading-check','Reading','Reading Check','A gentle reading check with pictures.','📖','[{"q":"Which word says CAT?","options":["CAT","CAR","CUP"],"answer":0},{"q":"\"The dog runs.\" Who runs?","options":["The dog","The cat","The bus"],"answer":0},{"q":"Which letter comes after A?","options":["B","D","Z"],"answer":0},{"q":"Which word rhymes with ball?","options":["tall","fish","sun"],"answer":0}]'),
('language-check','Language','Language Check','English and Malayalam word meanings.','🔤','[{"q":"Sun means?","options":["സൂര്യൻ","ചന്ദ്രൻ","നക്ഷത്രം"],"answer":0},{"q":"വീട് in English?","options":["House","Horse","Hat"],"answer":0},{"q":"Which is a greeting?","options":["Hello","Table","Green"],"answer":0},{"q":"Water means?","options":["വെള്ളം","വായു","മണ്ണ്"],"answer":0}]'),
('maths-check','Mathematics','Maths Check','Counting and simple sums.','🔢','[{"q":"1 + 2 = ?","options":["3","2","5"],"answer":0},{"q":"How many? 🐟🐟🐟🐟","options":["4","3","6"],"answer":0},{"q":"Which is bigger?","options":["7","4","2"],"answer":0},{"q":"5 - 1 = ?","options":["4","6","1"],"answer":0}]'),
('memory-check','Memory','Memory Check','Remember and choose.','🧠','[{"q":"Order was 🍎 🍌 🍇. What was second?","options":["🍌","🍎","🍇"],"answer":0},{"q":"Which animal did we see? 🐘","options":["Elephant","Tiger","Duck"],"answer":0},{"q":"Repeat pattern: 🔵🔴🔵 next?","options":["🔴","🔵","🟢"],"answer":0}]'),
('attention-check','Attention','Attention Check','Find what is different.','🎯','[{"q":"Odd one out: 🍎🍎🍌","options":["🍌","🍎","None"],"answer":0},{"q":"Odd one out: ⭐⭐⭐🌙","options":["🌙","⭐","None"],"answer":0},{"q":"Which is quiet time activity?","options":["Reading","Shouting","Running"],"answer":0}]'),
('communication-check','Communication','Communication Check','Feelings and kind words.','💬','[{"q":"Someone helps you. You say...","options":["Thank you","Go away","Nothing"],"answer":0},{"q":"😊 is...","options":["Happy","Angry","Tired"],"answer":0},{"q":"To ask for help you say...","options":["Please help me","Nothing","Bye"],"answer":0}]');