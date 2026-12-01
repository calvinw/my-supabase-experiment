-- Let signed-in users use the todos table at all.
-- Row level security (in the create_todos migration) still decides which rows
-- each person may see or change, so this does not open up anyone's todos.
grant select, insert, update, delete on public.todos to authenticated;
