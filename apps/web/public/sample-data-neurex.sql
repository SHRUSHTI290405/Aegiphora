create database if not exists neurex;
use neurex;

drop table if exists user_logins;
create table user_logins (
  id int primary key auto_increment,
  username varchar(120) not null,
  role varchar(120),
  department varchar(120),
  ip_address varchar(64),
  country varchar(80),
  latitude decimal(9,6),
  longitude decimal(9,6),
  status varchar(40),
  login_time datetime not null
);

drop table if exists vendor_payments;
create table vendor_payments (
  id int primary key auto_increment,
  vendor_name varchar(180) not null,
  invoice_id varchar(120),
  amount decimal(12,2) not null,
  category varchar(120),
  paid_at datetime not null,
  approved_by varchar(120)
);

drop table if exists service_tickets;
create table service_tickets (
  id int primary key auto_increment,
  service_name varchar(160) not null,
  owner varchar(120),
  status varchar(50),
  sla_deadline datetime,
  priority varchar(40),
  created_at datetime default current_timestamp
);

drop table if exists resource_usage;
create table resource_usage (
  id int primary key auto_increment,
  resource_name varchar(180) not null,
  cpu_usage int,
  memory_usage int,
  team varchar(120),
  captured_at datetime default current_timestamp
);

insert into user_logins (username, role, department, ip_address, country, latitude, longitude, status, login_time) values
('a.singh', 'Senior Engineer', 'Engineering', '103.14.22.81', 'India', 18.5204, 73.8567, 'success', now() - interval 25 minute),
('a.singh', 'Senior Engineer', 'Engineering', '185.220.102.9', 'Singapore', 1.3521, 103.8198, 'failed', now() - interval 18 minute),
('a.singh', 'Senior Engineer', 'Engineering', '185.220.102.9', 'Singapore', 1.3521, 103.8198, 'failed', now() - interval 16 minute),
('svc-finance-rpa', 'Automation Service', 'Finance', '14.98.44.8', 'India', 19.0760, 72.8777, 'success', now() - interval 52 minute),
('svc-finance-rpa', 'Automation Service', 'Finance', '14.98.44.8', 'India', 19.0760, 72.8777, 'success', now() - interval 49 minute),
('j.romero', 'Cloud Admin', 'Infrastructure', '18.185.2.17', 'Germany', 50.1109, 8.6821, 'success', now() - interval 35 minute);

insert into vendor_payments (vendor_name, invoice_id, amount, category, paid_at, approved_by) values
('CloudMatrix AWS Reseller', 'INV-1001', 320000.00, 'Cloud', now() - interval 4 day, 'svc-finance-rpa'),
('CloudMatrix AWS Reseller', 'INV-1002', 320000.00, 'Cloud', now() - interval 3 day, 'svc-finance-rpa'),
('SecureStack SaaS', 'SAS-2201', 91000.00, 'Subscription', now() - interval 9 day, 'j.romero'),
('SecureStack SaaS', 'SAS-2202', 91000.00, 'Subscription', now() - interval 2 day, 'j.romero'),
('Delta Procurement', 'DP-7781', 36100.00, 'Vendor Invoice', now() - interval 1 day, 'svc-finance-rpa'),
('Delta Procurement', 'DP-7781', 36100.00, 'Vendor Invoice', now() - interval 1 day, 'svc-finance-rpa');

insert into service_tickets (service_name, owner, status, sla_deadline, priority, created_at) values
('Customer Identity API', 'Platform Ops', 'open', now() + interval 2 hour, 'critical', now() - interval 3 hour),
('Finance Data Sync', 'ERP Team', 'open', now() + interval 4 hour, 'high', now() - interval 5 hour),
('Managed SOC Queue', 'Security Ops', 'in_progress', now() + interval 3 hour, 'high', now() - interval 2 hour);

insert into resource_usage (resource_name, cpu_usage, memory_usage, team, captured_at) values
('Unused DR Node 04', 18, 22, 'Infrastructure', now()),
('Threat Hunt Sandbox', 24, 31, 'Security', now()),
('Service Desk Team', 88, 76, 'Operations', now()),
('Billing Pipelines', 32, 27, 'Finance', now());

