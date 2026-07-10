CREATE TABLE meals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  household_id UUID NOT NULL REFERENCES households(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  is_favourite BOOLEAN NOT NULL DEFAULT FALSE,
  last_cooked TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX meals_household_idx ON meals(household_id);

ALTER PUBLICATION supabase_realtime ADD TABLE meals;
