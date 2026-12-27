-- Answers on a sent page (ADR 0259 point 3): Approve, or Request a change, on one thing of it.
-- `answer_on` is the mark the studio gave that thing (`data-answer`); only the studio that sent
-- the page knows what it stands for. An answer is never changed: another one is another row. Rows
-- go with their page, when it is deleted and at the daily purge. A page sent before this has none.

CREATE TABLE answers (
  id TEXT PRIMARY KEY,
  page_id TEXT NOT NULL REFERENCES pages(id),
  answer_on TEXT NOT NULL,
  said TEXT NOT NULL,
  body TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_dir TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX answers_page_id_idx ON answers(page_id);
