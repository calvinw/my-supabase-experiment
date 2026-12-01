-- Extra room for the details behind a todo. Existing todos get an empty note.
alter table public.todos add column notes text not null default '';
