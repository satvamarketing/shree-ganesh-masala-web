-- Enquiry numbers start at 1001: "#1" on a buyer's first order reads like a
-- brand-new shop. Restarts only the counter; no rows exist before launch.
ALTER SEQUENCE "Enquiry_number_seq" RESTART WITH 1001;
