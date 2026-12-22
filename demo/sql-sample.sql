-- Muestra sintetica SQL para tipos, tablas, funciones agregadas y literales.
CREATE TABLE palette_tokens (
  token_id INT NOT NULL,
  token_name VARCHAR(64) NOT NULL,
  contrast_ratio DECIMAL(5, 2) NOT NULL,
  is_accessible BOOLEAN NOT NULL DEFAULT TRUE,
  audited_at TIMESTAMP NULL
);

SELECT
  t.token_name,
  COUNT(t.token_id) AS sample_count,
  AVG(t.contrast_ratio) AS average_ratio
FROM palette_tokens AS t
INNER JOIN palette_groups AS g ON g.group_id = t.token_id
WHERE t.is_accessible = TRUE AND t.audited_at IS NOT NULL
GROUP BY t.token_name;
