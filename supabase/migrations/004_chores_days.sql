ALTER TABLE chores ADD COLUMN IF NOT EXISTS days INTEGER[];

COMMENT ON COLUMN chores.days IS '0=Sun 1=Mon 2=Tue 3=Wed 4=Thu 5=Fri 6=Sat — NULL means every day';
