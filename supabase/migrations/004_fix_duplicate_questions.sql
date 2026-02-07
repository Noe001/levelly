-- Remove duplicate questions, keeping only the first inserted row per order_index
DELETE FROM questions
WHERE id NOT IN (
  SELECT DISTINCT ON (order_index) id
  FROM questions
  ORDER BY order_index, created_at ASC
);
