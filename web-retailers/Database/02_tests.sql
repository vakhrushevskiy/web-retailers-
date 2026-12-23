begin;

insert into public.retailers(id, name, code, parent_id, type_id, status_id, priority)
values
  (-101, 'Тест А', 'TEST-101', null, 1, 1, 1),
  (-102, 'Тест Б', 'TEST-102', null, 1, 1, 1),
  (-103, 'Тест В', 'TEST-103', null, 1, 1, 1),
  (-104, 'Тест Г', 'TEST-104', null, 1, 1, 1),
  (-105, 'Тест Д', 'TEST-105', null, 1, 1, 1),
  (-106, 'Тест Е', 'TEST-106', null, 1, 1, 1),
  (-107, 'Тест Ж', 'TEST-107', null, 1, 1, 1);

update public.retailers set parent_id = case id
  when -101 then -102
  when -102 then -101
  when -103 then -104
  when -104 then -105
  when -105 then -103
  when -106 then -106
  when -107 then -103
end
where id between -107 and -101;

with cases(test_name, retailer_id, expected_status, expected_nodes) as (
  values
    ('Дерево без цикла', (select id from public.retailers where code = 'RET-004'), 'ok', '[]'::jsonb),
    ('Цикл из двух узлов', -101, 'cycle', '[-101,-102]'::jsonb),
    ('Цикл из трех узлов', -103, 'cycle', '[-103,-104,-105]'::jsonb),
    ('Ссылка на себя', -106, 'cycle', '[-106]'::jsonb),
    ('Несуществующий ID', -999999, 'not_found', '[]'::jsonb),
    ('Вход в цикл извне', -107, 'cycle', '[-103,-104,-105]'::jsonb)
), results as (
  select *, public.check_cycle(retailer_id) as actual from cases
)
select test_name, retailer_id, expected_status,
  actual->>'status' as actual_status,
  actual->'path' as path,
  actual->'cycle_nodes' as cycle_nodes,
  (actual->>'status' = expected_status and actual->'cycle_nodes' = expected_nodes) as passed
from results;

rollback;
