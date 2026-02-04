-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE embeddings ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if user is viewer
CREATE OR REPLACE FUNCTION is_viewer()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'viewer'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles policies
CREATE POLICY "Users can view all profiles" ON profiles
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE TO authenticated USING (id = auth.uid() OR is_admin());

-- Companies policies
CREATE POLICY "Authenticated users can view all companies" ON companies
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Non-viewers can insert companies" ON companies
  FOR INSERT TO authenticated WITH CHECK (NOT is_viewer());

CREATE POLICY "Owners and admins can update companies" ON companies
  FOR UPDATE TO authenticated USING (owner_id = auth.uid() OR is_admin());

CREATE POLICY "Owners and admins can delete companies" ON companies
  FOR DELETE TO authenticated USING (owner_id = auth.uid() OR is_admin());

-- Contacts policies
CREATE POLICY "Authenticated users can view all contacts" ON contacts
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Non-viewers can insert contacts" ON contacts
  FOR INSERT TO authenticated WITH CHECK (NOT is_viewer());

CREATE POLICY "Owners and admins can update contacts" ON contacts
  FOR UPDATE TO authenticated USING (owner_id = auth.uid() OR is_admin());

CREATE POLICY "Owners and admins can delete contacts" ON contacts
  FOR DELETE TO authenticated USING (owner_id = auth.uid() OR is_admin());

-- Deals policies
CREATE POLICY "Authenticated users can view all deals" ON deals
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Non-viewers can insert deals" ON deals
  FOR INSERT TO authenticated WITH CHECK (NOT is_viewer());

CREATE POLICY "Owners and admins can update deals" ON deals
  FOR UPDATE TO authenticated USING (owner_id = auth.uid() OR is_admin());

CREATE POLICY "Owners and admins can delete deals" ON deals
  FOR DELETE TO authenticated USING (owner_id = auth.uid() OR is_admin());

-- Activities policies
CREATE POLICY "Authenticated users can view all activities" ON activities
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Non-viewers can insert activities" ON activities
  FOR INSERT TO authenticated WITH CHECK (NOT is_viewer());

CREATE POLICY "Authors and admins can update activities" ON activities
  FOR UPDATE TO authenticated USING (user_id = auth.uid() OR is_admin());

CREATE POLICY "Authors and admins can delete activities" ON activities
  FOR DELETE TO authenticated USING (user_id = auth.uid() OR is_admin());

-- Projects policies
CREATE POLICY "Authenticated users can view all projects" ON projects
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Non-viewers can insert projects" ON projects
  FOR INSERT TO authenticated WITH CHECK (NOT is_viewer());

CREATE POLICY "Owners and admins can update projects" ON projects
  FOR UPDATE TO authenticated USING (owner_id = auth.uid() OR is_admin());

CREATE POLICY "Owners and admins can delete projects" ON projects
  FOR DELETE TO authenticated USING (owner_id = auth.uid() OR is_admin());

-- Tasks policies
CREATE POLICY "Authenticated users can view all tasks" ON tasks
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Non-viewers can insert tasks" ON tasks
  FOR INSERT TO authenticated WITH CHECK (NOT is_viewer());

CREATE POLICY "Authenticated non-viewers can update tasks" ON tasks
  FOR UPDATE TO authenticated USING (NOT is_viewer());

CREATE POLICY "Admins can delete tasks" ON tasks
  FOR DELETE TO authenticated USING (is_admin());

-- Task comments policies
CREATE POLICY "Authenticated users can view all comments" ON task_comments
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Non-viewers can insert comments" ON task_comments
  FOR INSERT TO authenticated WITH CHECK (NOT is_viewer());

CREATE POLICY "Authors and admins can update comments" ON task_comments
  FOR UPDATE TO authenticated USING (user_id = auth.uid() OR is_admin());

CREATE POLICY "Authors and admins can delete comments" ON task_comments
  FOR DELETE TO authenticated USING (user_id = auth.uid() OR is_admin());

-- AI conversations policies
CREATE POLICY "Users can view own conversations" ON ai_conversations
  FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Users can insert own conversations" ON ai_conversations
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own conversations" ON ai_conversations
  FOR UPDATE TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Users can delete own conversations" ON ai_conversations
  FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Embeddings policies (service role handles writes, authenticated users can read)
CREATE POLICY "Authenticated users can view embeddings" ON embeddings
  FOR SELECT TO authenticated USING (true);
