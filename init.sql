CREATE TABLE visit_counter (
    id integer PRIMARY KEY,
    total integer NOT NULL DEFAULT 0
);

INSERT INTO visit_counter (id) VALUES (1);