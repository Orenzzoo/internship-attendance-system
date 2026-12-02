-- BulSU interns need 500 hours instead of the default 400.
-- The app, the progress bars and the PDF all read required_hours, so this is the only change needed.
update public.students set required_hours = 500 where school = 'bulsu';
