-- TCoEFS: new homepage photographs (December 2026)
--
-- Run once in Supabase: SQL Editor > New query > paste > Run.
-- It hides the current homepage pictures (they are kept, not deleted, and can
-- be shown again in Admin > Homepage Pictures) and adds eight new ones.
-- Running it again does not add duplicates.

update public.hero_slides
set is_active = false, updated_by = 'hero-slides-2026.sql'
where image_url not like '/hero/slides/%';

insert into public.hero_slides (image_url, alt_text, caption, display_order, is_active, updated_by)
select v.image_url, v.alt_text, v.caption, v.display_order, true, 'hero-slides-2026.sql'
from (values
  ('/hero/slides/delegation-goats.webp',
   'Sheep and goats running past visiting U.S. partners and Centre staff at the Veterinary Teaching Hospital',
   'U.S. Livestock Genetics Export and Reproduction Specialty Group delegation at the Veterinary Teaching Hospital, University of Jos, October 2025.', 1),
  ('/hero/slides/world-food-day-produce.webp',
   'Bowls of tomatoes, carrots, potatoes, ginger and grains on display',
   'Produce on display at Plateau State''s World Food Day celebration, October 2025.', 2),
  ('/hero/slides/microscope.webp',
   'A participant in a white coat looking into a microscope',
   'A participant at the microscope during reproductive biotechnology training, November 2026.', 3),
  ('/hero/slides/farm-evaluators.webp',
   'Evaluators and Centre staff examining freshly lifted crops on the research farm',
   'TETFund evaluators inspecting crops on the Centre''s research farm, September 2026.', 4),
  ('/hero/slides/dairy-students.webp',
   'Students beside a row of cows in a milking parlour',
   'Students affiliated with the Centre on a study visit to Arla Dano Dairy Village, October 2026.', 5),
  ('/hero/slides/inaugural-lecture.webp',
   'Academics in red and blue gowns standing on stage',
   'The 123rd University of Jos inaugural lecture, delivered by Deputy Director Prof. Uchele Okpanachi, April 2026.', 6),
  ('/hero/slides/programme-pen.webp',
   'Goats and sheep in the animal pen for the small ruminant programme',
   'Animals in the pen for the small ruminant breed improvement programme, Veterinary Teaching Hospital, November 2026.', 7),
  ('/hero/slides/world-food-day-hall.webp',
   'A packed hall facing a decorated stage at the World Food Day celebration',
   'Plateau State''s World Food Day 2025 celebration, where the Centre''s Director gave the keynote.', 8)
) as v(image_url, alt_text, caption, display_order)
where not exists (select 1 from public.hero_slides h where h.image_url = v.image_url);
