CREATE TABLE sources (
  slug text PRIMARY KEY, title text NOT NULL, url text UNIQUE NOT NULL, published text NOT NULL
);
CREATE TABLE guide_versions (
  slug text NOT NULL REFERENCES sources(slug), version integer NOT NULL CHECK(version > 0),
  definition jsonb NOT NULL, PRIMARY KEY(slug,version)
);
CREATE TABLE projects (
  id uuid PRIMARY KEY, owner_id text NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
  name text NOT NULL, audience text NOT NULL, problem text NOT NULL, stage text NOT NULL,
  goal text NOT NULL, constraints text NOT NULL, difficulty text NOT NULL,
  version integer NOT NULL DEFAULT 1, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX projects_owner ON projects(owner_id,updated_at DESC,id);
CREATE TABLE attempts (
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE, slug text NOT NULL, guide_version integer NOT NULL,
  answers jsonb NOT NULL, status text NOT NULL CHECK(status IN ('draft','complete')), revision integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY(project_id,slug,guide_version), FOREIGN KEY(slug,guide_version) REFERENCES guide_versions(slug,version)
);
CREATE TABLE experiments (
  id uuid PRIMARY KEY, project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  source_slug text NOT NULL, guide_version integer NOT NULL, hypothesis text NOT NULL, action text NOT NULL,
  expected_signal text NOT NULL, due_date date, created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY(project_id,source_slug,guide_version) REFERENCES attempts(project_id,slug,guide_version) ON DELETE CASCADE
);
CREATE INDEX experiments_project ON experiments(project_id,created_at,id);
CREATE TABLE observations (
  id uuid PRIMARY KEY, experiment_id uuid NOT NULL REFERENCES experiments(id) ON DELETE CASCADE,
  actual text NOT NULL, next_step text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX observations_experiment ON observations(experiment_id,created_at,id);
CREATE TABLE preferences (
  owner_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  theme text NOT NULL CHECK(theme IN ('light','dark')), revision integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now()
);
