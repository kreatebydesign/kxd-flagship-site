import * as migration_20260609_172230_init from './20260609_172230_init';
import * as migration_20260609_insights_expand from './20260609_insights_expand';
import * as migration_20260609_kxd_os_phase2a from './20260609_kxd_os_phase2a';
import * as migration_20260609_project_inquiries from './20260609_project_inquiries';
import * as migration_20260609_project_inquiries_status_expand from './20260609_project_inquiries_status_expand';
import * as migration_20260609_projects_expand from './20260609_projects_expand';
import * as migration_20260609_retainers_enhance from './20260609_retainers_enhance';
import * as migration_20260609_services_expand from './20260609_services_expand';
import * as migration_20260610_kxd_creative_engine from './20260610_kxd_creative_engine';
import * as migration_20260614_payload_locked_documents_expand from './20260614_payload_locked_documents_expand';
import * as migration_20260614_phase5b_reel_renderer from './20260614_phase5b_reel_renderer';
import * as migration_20260615_phase4a_creative_generation from './20260615_phase4a_creative_generation';
import * as migration_20260615_phase5a_promo_video_reels from './20260615_phase5a_promo_video_reels';
import * as migration_20260619_phase4a_client_onboarding from './20260619_phase4a_client_onboarding';
import * as migration_20260620_phase5a_client_portal from './20260620_phase5a_client_portal';
import * as migration_20260621_phase6a_website_auditor from './20260621_phase6a_website_auditor';
import * as migration_20260622_phase1_research_leads from './20260622_phase1_research_leads';
import * as migration_20260623_phase2a_junior_creators from './20260623_phase2a_junior_creators';
import * as migration_20260623_phase2a_payload_preferences_rels from './20260623_phase2a_payload_preferences_rels';
import * as migration_20260624_phase2b_junior_creator_shifts from './20260624_phase2b_junior_creator_shifts';
import * as migration_20260625_website_audit_abuse_protection from './20260625_website_audit_abuse_protection';
import * as migration_20260626_phase1_executive_client_profiles from './20260626_phase1_executive_client_profiles';
import * as migration_20260627_client_launch_timeline from './20260627_client_launch_timeline';
import * as migration_20260628_phase5b_infrastructure_manager from './20260628_phase5b_infrastructure_manager';
import * as migration_20260629_phase5d_executive_timeline from './20260629_phase5d_executive_timeline';
import * as migration_20260630_phase5e_automation_engine from './20260630_phase5e_automation_engine';
import * as migration_20260701_phase6a_sales_engine from './20260701_phase6a_sales_engine';
import * as migration_20260702_phase6b_client_acquisition from './20260702_phase6b_client_acquisition';
import * as migration_20260703_phase6c_executive_reporting from './20260703_phase6c_executive_reporting';
import * as migration_20260704_phase6e_executive_notes from './20260704_phase6e_executive_notes';
import * as migration_20260705_phase7a_kxd_brain from './20260705_phase7a_kxd_brain';
import * as migration_20260706_phase7e_playbooks_sop_engine from './20260706_phase7e_playbooks_sop_engine';
import * as migration_20260707_phase7f_client_success_engine from './20260707_phase7f_client_success_engine';
import * as migration_20260708_phase7h_client_work_manager from './20260708_phase7h_client_work_manager';
import * as migration_20260709_phase8a_kxd_genesis from './20260709_phase8a_kxd_genesis';
import * as migration_20260710_phase8b_launch_qa from './20260710_phase8b_launch_qa';
import * as migration_20260711_phase8c_client_communications from './20260711_phase8c_client_communications';
import * as migration_20260712_phase8e_client_actions from './20260712_phase8e_client_actions';
import * as migration_20260713_phase9a_executive_proposals from './20260713_phase9a_executive_proposals';
import * as migration_20260714_phase9c_proposal_conversion_contracts from './20260714_phase9c_proposal_conversion_contracts';
import * as migration_20260715_phase9d_financial_command_center from './20260715_phase9d_financial_command_center';
import * as migration_20260716_phase10a_performance_reports from './20260716_phase10a_performance_reports';
import * as migration_20260717_phase12a2_work_items from './20260717_phase12a2_work_items';
import * as migration_20260718_phase12a_ces_experience_profiles from './20260718_phase12a_ces_experience_profiles';
import * as migration_20260719_phase12a_ces_enabled_modules_json from './20260719_phase12a_ces_enabled_modules_json';
import * as migration_20260720_phase12a5_website_review_requests from './20260720_phase12a5_website_review_requests';
import * as migration_20260721_phase12c_website_review_v2 from './20260721_phase12c_website_review_v2';
import * as migration_20260722_phase12d_website_review_schema_ensure from './20260722_phase12d_website_review_schema_ensure';
import * as migration_20260723_phase12h_portal_welcome from './20260723_phase12h_portal_welcome';
import * as migration_20260724_phase13a_portal_users_active from './20260724_phase13a_portal_users_active';
import * as migration_20260725_phase14b_work_engine from './20260725_phase14b_work_engine';
import * as migration_20260726_phase18g_client_review_media_storage from './20260726_phase18g_client_review_media_storage';
import * as migration_20260727_phase20a_work_engine_foundation from './20260727_phase20a_work_engine_foundation';
import * as migration_20260728_phase20e_activity_engine from './20260728_phase20e_activity_engine';
import * as migration_20260729_phase20f_training_enablement from './20260729_phase20f_training_enablement';
import * as migration_20260730_phase20g_operations_experience from './20260730_phase20g_operations_experience';
import * as migration_20260731_phase24a_work_planned_for_date from './20260731_phase24a_work_planned_for_date';
import * as migration_20260801_phase25b_scheduling_domain from './20260801_phase25b_scheduling_domain';
import * as migration_20260802_phase26b1_active_proposal_integrity from './20260802_phase26b1_active_proposal_integrity';
import * as migration_20260803_phase26b1_active_unique_index from './20260803_phase26b1_active_unique_index';
import * as migration_20260804_phase26c_calendar_write_fields from './20260804_phase26c_calendar_write_fields';
import * as migration_20260805_phase26c1_timeline_source_module_work from './20260805_phase26c1_timeline_source_module_work';
import * as migration_20260806_phase27a_calendar_sync_fields from './20260806_phase27a_calendar_sync_fields';
import * as migration_20260807_phase28b_sales_leads_estimated_mrr_column from './20260807_phase28b_sales_leads_estimated_mrr_column';
import * as migration_20260809_client_inventory_source_identity from './20260809_client_inventory_source_identity';
import * as migration_20260826_qr_codes from './20260826_qr_codes';
import * as migration_20260827_revenue_pipeline_foundation from './20260827_revenue_pipeline_foundation';
import * as migration_20260828_research_lead_qualification from './20260828_research_lead_qualification';
import * as migration_20260829_acquisition_inbound_sales_promotion from './20260829_acquisition_inbound_sales_promotion';
import * as migration_20260830_managed_client_lead_operations from './20260830_managed_client_lead_operations';
import * as migration_20260831_sales_closed_loop_v1 from './20260831_sales_closed_loop_v1';
import * as migration_20260901_proposal_manual_delivery from './20260901_proposal_manual_delivery';
import * as migration_20260902_research_lead_opportunity_intelligence from './20260902_research_lead_opportunity_intelligence';
import * as migration_20260903_client_infrastructure_website_editor_url from './20260903_client_infrastructure_website_editor_url';
import * as migration_20260912_kxd_acquisition_persistence from './20260912_kxd_acquisition_persistence';
import * as migration_20260712_phase29c_reporting_provider_connections from './20260712_phase29c_reporting_provider_connections';
import * as migration_20260713_phase31c_reporting_facts from './20260713_phase31c_reporting_facts';
import * as migration_20260713_phase32b_google_ads_customer_fields from './20260713_phase32b_google_ads_customer_fields';
import * as migration_20260714_phase33a_reporting_automation from './20260714_phase33a_reporting_automation';
import * as migration_20260714_phase33a1_reporting_scheduler_reliability from './20260714_phase33a1_reporting_scheduler_reliability';
import * as migration_20260714_phase33a2_reporting_sync_state_foreign_key from './20260714_phase33a2_reporting_sync_state_foreign_key';
import * as migration_20260714_phase34a_client_launch_drafts from './20260714_phase34a_client_launch_drafts';
import * as migration_20260714_phase34b_client_inventory_vehicles from './20260714_phase34b_client_inventory_vehicles';
import * as migration_20260714_phase34d_website_workspace_client_requests from './20260714_phase34d_website_workspace_client_requests';
import * as migration_20260808_phase35a_client_plans_entitlements from './20260808_phase35a_client_plans_entitlements';
import * as migration_20260809_phase35b_client_upgrade_requests from './20260809_phase35b_client_upgrade_requests';
import * as migration_20260810_website_audit_report_generator from './20260810_website_audit_report_generator';
import * as migration_20260811_proposal_contract_builder from './20260811_proposal_contract_builder';
import * as migration_20260812_proposal_lifecycle_package from './20260812_proposal_lifecycle_package';
import * as migration_20260813_commercial_documents from './20260813_commercial_documents';
import * as migration_20260721_phase36a_commercial_agreements from './20260721_phase36a_commercial_agreements';
import * as migration_20260721_phase37g_billing_configuration from './20260721_phase37g_billing_configuration';
import * as migration_20260721_phase37i_stripe_customer_mapping from './20260721_phase37i_stripe_customer_mapping';
import * as migration_20260724_phase38a_staff_experience from './20260724_phase38a_staff_experience';
import * as migration_20260724_phase38b_daily_staff_plan from './20260724_phase38b_daily_staff_plan';
import * as migration_20260724_phase38c_staff_help_requests from './20260724_phase38c_staff_help_requests';
import * as migration_20260724_phase38d_staff_help_intelligence from './20260724_phase38d_staff_help_intelligence';
import * as migration_20260727_phase3_client_relationship_intelligence from './20260727_phase3_client_relationship_intelligence';
import * as migration_20260728_phase4_portal_client_memberships from './20260728_phase4_portal_client_memberships';
import * as migration_20260814_phase4_portal_identity_security from './20260814_phase4_portal_identity_security';
import * as migration_20260731_branded_client_monthly_reports from './20260731_branded_client_monthly_reports';
import * as migration_20260803_junior_creator_assigned_tasks from './20260803_junior_creator_assigned_tasks';
import * as migration_20260815_phase6_connect_c0_foundation from './20260815_phase6_connect_c0_foundation';
import * as migration_20260816_phase6_connect_c1_messaging from './20260816_phase6_connect_c1_messaging';
import * as migration_20260806_161412_junior_creator_shift_corrections from './20260806_161412_junior_creator_shift_corrections';
import * as migration_20260817_direct_agreement_workflow from './20260817_direct_agreement_workflow';
import * as migration_20260818_external_payment_revenue_event_types from './20260818_external_payment_revenue_event_types';
import * as migration_20260807_junior_creator_timer_safety from './20260807_junior_creator_timer_safety';
import * as migration_20260823_client_site_events from './20260823_client_site_events';
import * as migration_20260824_csi_v1b_sale_commission from './20260824_csi_v1b_sale_commission';
import * as migration_20260825_client_service_assignments from './20260825_client_service_assignments';
import * as migration_20260916_mission01_capability_bridge from './20260916_mission01_capability_bridge';
import * as migration_20260916_mission03b_commercial_foundation from './20260916_mission03b_commercial_foundation';
import * as migration_20261002_primal_phase1_lead_command_foundation from './20261002_primal_phase1_lead_command_foundation';
import * as migration_20261003_client_inventory_referenced_media from './20261003_client_inventory_referenced_media';
import * as migration_20261003_client_calendar_events from './20261003_client_calendar_events';
import * as migration_20261004_partner_portal_phase1 from './20261004_partner_portal_phase1';
import * as migration_20261005_partner_portal_phase1_1 from './20261005_partner_portal_phase1_1';
import * as migration_20261007_partner_portal_phase3_invitations from './20261007_partner_portal_phase3_invitations';
import * as migration_20261008_partner_portal_phase4_network_directory from './20261008_partner_portal_phase4_network_directory';
import * as migration_20261016_staff_client_assignments from './20261016_staff_client_assignments';
import * as migration_20261018_work_acceptance_criteria from './20261018_work_acceptance_criteria';
import * as migration_20261019_phase2a_staff_client_notes from './20261019_phase2a_staff_client_notes';
import * as migration_20261020_staff_documents_release_a from './20261020_staff_documents_release_a';
import * as migration_20261021_staff_documents_release_b_phase1 from './20261021_staff_documents_release_b_phase1';
import * as migration_20261022_staff_sales_development_phase1 from './20261022_staff_sales_development_phase1';
import * as migration_20261023_staff_time_b1_foundation from './20261023_staff_time_b1_foundation';
import * as migration_20261024_staff_document_template_operator_workflow from './20261024_staff_document_template_operator_workflow';
import * as migration_20261025_staff_pay_period_reviews from './20261025_staff_pay_period_reviews';
import * as migration_20261101_staff_time_pay_requests from './20261101_staff_time_pay_requests';
import * as migration_20261102_staff_pay_historical_entries from './20261102_staff_pay_historical_entries';
import * as migration_20261109_staff_wage_external_payments from './20261109_staff_wage_external_payments';
import * as migration_20261201_staff_wage_partial_allocations from './20261201_staff_wage_partial_allocations';
import * as migration_20261202_staff_employee_advances from './20261202_staff_employee_advances';
import * as migration_20261203_staff_cash_disbursements from './20261203_staff_cash_disbursements';
import * as migration_20261203_sales_intelligence_s2_s3_radar from './20261203_sales_intelligence_s2_s3_radar';
import * as migration_20261205_sales_stage_b_c_closure from './20261205_sales_stage_b_c_closure';
import * as migration_20261209_sales_prospect_suppressions from './20261209_sales_prospect_suppressions';
import * as migration_20261212_sales_leads_intelligence_qualification_fields from './20261212_sales_leads_intelligence_qualification_fields';
import * as migration_20261027_platform_economics_snapshots from './20261027_platform_economics_snapshots';
import * as migration_20261028_phase17_project_inquiry_attribution from './20261028_phase17_project_inquiry_attribution';
import * as migration_20261029_staff_sales_activity_staff_recording from './20261029_staff_sales_activity_staff_recording';
import * as migration_20261112_client_calendar_event_type_track_day from './20261112_client_calendar_event_type_track_day';
import * as migration_20261116_client_calendar_event_pricing from './20261116_client_calendar_event_pricing';
import * as migration_20261117_client_inquiries_registration_payment from './20261117_client_inquiries_registration_payment';

export const migrations = [
  {
    up: migration_20260609_172230_init.up,
    down: migration_20260609_172230_init.down,
    name: '20260609_172230_init',
  },
  {
    up: migration_20260609_insights_expand.up,
    down: migration_20260609_insights_expand.down,
    name: '20260609_insights_expand',
  },
  {
    up: migration_20260609_kxd_os_phase2a.up,
    down: migration_20260609_kxd_os_phase2a.down,
    name: '20260609_kxd_os_phase2a',
  },
  {
    up: migration_20260609_project_inquiries.up,
    down: migration_20260609_project_inquiries.down,
    name: '20260609_project_inquiries',
  },
  {
    up: migration_20260609_project_inquiries_status_expand.up,
    down: migration_20260609_project_inquiries_status_expand.down,
    name: '20260609_project_inquiries_status_expand',
  },
  {
    up: migration_20260609_projects_expand.up,
    down: migration_20260609_projects_expand.down,
    name: '20260609_projects_expand',
  },
  {
    up: migration_20260609_retainers_enhance.up,
    down: migration_20260609_retainers_enhance.down,
    name: '20260609_retainers_enhance',
  },
  {
    up: migration_20260609_services_expand.up,
    down: migration_20260609_services_expand.down,
    name: '20260609_services_expand',
  },
  {
    up: migration_20260610_kxd_creative_engine.up,
    down: migration_20260610_kxd_creative_engine.down,
    name: '20260610_kxd_creative_engine',
  },
  {
    up: migration_20260614_payload_locked_documents_expand.up,
    down: migration_20260614_payload_locked_documents_expand.down,
    name: '20260614_payload_locked_documents_expand',
  },
  {
    up: migration_20260614_phase5b_reel_renderer.up,
    down: migration_20260614_phase5b_reel_renderer.down,
    name: '20260614_phase5b_reel_renderer',
  },
  {
    up: migration_20260615_phase4a_creative_generation.up,
    down: migration_20260615_phase4a_creative_generation.down,
    name: '20260615_phase4a_creative_generation',
  },
  {
    up: migration_20260615_phase5a_promo_video_reels.up,
    down: migration_20260615_phase5a_promo_video_reels.down,
    name: '20260615_phase5a_promo_video_reels',
  },
  {
    up: migration_20260619_phase4a_client_onboarding.up,
    down: migration_20260619_phase4a_client_onboarding.down,
    name: '20260619_phase4a_client_onboarding',
  },
  {
    up: migration_20260620_phase5a_client_portal.up,
    down: migration_20260620_phase5a_client_portal.down,
    name: '20260620_phase5a_client_portal',
  },
  {
    up: migration_20260621_phase6a_website_auditor.up,
    down: migration_20260621_phase6a_website_auditor.down,
    name: '20260621_phase6a_website_auditor',
  },
  {
    up: migration_20260622_phase1_research_leads.up,
    down: migration_20260622_phase1_research_leads.down,
    name: '20260622_phase1_research_leads',
  },
  {
    up: migration_20260623_phase2a_junior_creators.up,
    down: migration_20260623_phase2a_junior_creators.down,
    name: '20260623_phase2a_junior_creators',
  },
  {
    up: migration_20260623_phase2a_payload_preferences_rels.up,
    down: migration_20260623_phase2a_payload_preferences_rels.down,
    name: '20260623_phase2a_payload_preferences_rels',
  },
  {
    up: migration_20260624_phase2b_junior_creator_shifts.up,
    down: migration_20260624_phase2b_junior_creator_shifts.down,
    name: '20260624_phase2b_junior_creator_shifts',
  },
  {
    up: migration_20260625_website_audit_abuse_protection.up,
    down: migration_20260625_website_audit_abuse_protection.down,
    name: '20260625_website_audit_abuse_protection',
  },
  {
    up: migration_20260626_phase1_executive_client_profiles.up,
    down: migration_20260626_phase1_executive_client_profiles.down,
    name: '20260626_phase1_executive_client_profiles',
  },
  {
    up: migration_20260627_client_launch_timeline.up,
    down: migration_20260627_client_launch_timeline.down,
    name: '20260627_client_launch_timeline',
  },
  {
    up: migration_20260628_phase5b_infrastructure_manager.up,
    down: migration_20260628_phase5b_infrastructure_manager.down,
    name: '20260628_phase5b_infrastructure_manager',
  },
  {
    up: migration_20260629_phase5d_executive_timeline.up,
    down: migration_20260629_phase5d_executive_timeline.down,
    name: '20260629_phase5d_executive_timeline',
  },
  {
    up: migration_20260630_phase5e_automation_engine.up,
    down: migration_20260630_phase5e_automation_engine.down,
    name: '20260630_phase5e_automation_engine',
  },
  {
    up: migration_20260701_phase6a_sales_engine.up,
    down: migration_20260701_phase6a_sales_engine.down,
    name: '20260701_phase6a_sales_engine',
  },
  {
    up: migration_20260702_phase6b_client_acquisition.up,
    down: migration_20260702_phase6b_client_acquisition.down,
    name: '20260702_phase6b_client_acquisition',
  },
  {
    up: migration_20260703_phase6c_executive_reporting.up,
    down: migration_20260703_phase6c_executive_reporting.down,
    name: '20260703_phase6c_executive_reporting',
  },
  {
    up: migration_20260704_phase6e_executive_notes.up,
    down: migration_20260704_phase6e_executive_notes.down,
    name: '20260704_phase6e_executive_notes',
  },
  {
    up: migration_20260705_phase7a_kxd_brain.up,
    down: migration_20260705_phase7a_kxd_brain.down,
    name: '20260705_phase7a_kxd_brain',
  },
  {
    up: migration_20260706_phase7e_playbooks_sop_engine.up,
    down: migration_20260706_phase7e_playbooks_sop_engine.down,
    name: '20260706_phase7e_playbooks_sop_engine',
  },
  {
    up: migration_20260707_phase7f_client_success_engine.up,
    down: migration_20260707_phase7f_client_success_engine.down,
    name: '20260707_phase7f_client_success_engine',
  },
  {
    up: migration_20260708_phase7h_client_work_manager.up,
    down: migration_20260708_phase7h_client_work_manager.down,
    name: '20260708_phase7h_client_work_manager',
  },
  {
    up: migration_20260709_phase8a_kxd_genesis.up,
    down: migration_20260709_phase8a_kxd_genesis.down,
    name: '20260709_phase8a_kxd_genesis',
  },
  {
    up: migration_20260710_phase8b_launch_qa.up,
    down: migration_20260710_phase8b_launch_qa.down,
    name: '20260710_phase8b_launch_qa',
  },
  {
    up: migration_20260711_phase8c_client_communications.up,
    down: migration_20260711_phase8c_client_communications.down,
    name: '20260711_phase8c_client_communications',
  },
  {
    up: migration_20260712_phase8e_client_actions.up,
    down: migration_20260712_phase8e_client_actions.down,
    name: '20260712_phase8e_client_actions',
  },
  {
    up: migration_20260713_phase9a_executive_proposals.up,
    down: migration_20260713_phase9a_executive_proposals.down,
    name: '20260713_phase9a_executive_proposals',
  },
  {
    up: migration_20260714_phase9c_proposal_conversion_contracts.up,
    down: migration_20260714_phase9c_proposal_conversion_contracts.down,
    name: '20260714_phase9c_proposal_conversion_contracts',
  },
  {
    up: migration_20260715_phase9d_financial_command_center.up,
    down: migration_20260715_phase9d_financial_command_center.down,
    name: '20260715_phase9d_financial_command_center',
  },
  {
    up: migration_20260716_phase10a_performance_reports.up,
    down: migration_20260716_phase10a_performance_reports.down,
    name: '20260716_phase10a_performance_reports',
  },
  {
    up: migration_20260717_phase12a2_work_items.up,
    down: migration_20260717_phase12a2_work_items.down,
    name: '20260717_phase12a2_work_items',
  },
  {
    up: migration_20260718_phase12a_ces_experience_profiles.up,
    down: migration_20260718_phase12a_ces_experience_profiles.down,
    name: '20260718_phase12a_ces_experience_profiles',
  },
  {
    up: migration_20260719_phase12a_ces_enabled_modules_json.up,
    down: migration_20260719_phase12a_ces_enabled_modules_json.down,
    name: '20260719_phase12a_ces_enabled_modules_json',
  },
  {
    up: migration_20260720_phase12a5_website_review_requests.up,
    down: migration_20260720_phase12a5_website_review_requests.down,
    name: '20260720_phase12a5_website_review_requests',
  },
  {
    up: migration_20260721_phase12c_website_review_v2.up,
    down: migration_20260721_phase12c_website_review_v2.down,
    name: '20260721_phase12c_website_review_v2',
  },
  {
    up: migration_20260722_phase12d_website_review_schema_ensure.up,
    down: migration_20260722_phase12d_website_review_schema_ensure.down,
    name: '20260722_phase12d_website_review_schema_ensure',
  },
  {
    up: migration_20260723_phase12h_portal_welcome.up,
    down: migration_20260723_phase12h_portal_welcome.down,
    name: '20260723_phase12h_portal_welcome',
  },
  {
    up: migration_20260724_phase13a_portal_users_active.up,
    down: migration_20260724_phase13a_portal_users_active.down,
    name: '20260724_phase13a_portal_users_active',
  },
  {
    up: migration_20260725_phase14b_work_engine.up,
    down: migration_20260725_phase14b_work_engine.down,
    name: '20260725_phase14b_work_engine',
  },
  {
    up: migration_20260726_phase18g_client_review_media_storage.up,
    down: migration_20260726_phase18g_client_review_media_storage.down,
    name: '20260726_phase18g_client_review_media_storage',
  },
  {
    up: migration_20260727_phase20a_work_engine_foundation.up,
    down: migration_20260727_phase20a_work_engine_foundation.down,
    name: '20260727_phase20a_work_engine_foundation',
  },
  {
    up: migration_20260728_phase20e_activity_engine.up,
    down: migration_20260728_phase20e_activity_engine.down,
    name: '20260728_phase20e_activity_engine',
  },
  {
    up: migration_20260729_phase20f_training_enablement.up,
    down: migration_20260729_phase20f_training_enablement.down,
    name: '20260729_phase20f_training_enablement',
  },
  {
    up: migration_20260730_phase20g_operations_experience.up,
    down: migration_20260730_phase20g_operations_experience.down,
    name: '20260730_phase20g_operations_experience',
  },
  {
    up: migration_20260731_phase24a_work_planned_for_date.up,
    down: migration_20260731_phase24a_work_planned_for_date.down,
    name: '20260731_phase24a_work_planned_for_date',
  },
  {
    up: migration_20260801_phase25b_scheduling_domain.up,
    down: migration_20260801_phase25b_scheduling_domain.down,
    name: '20260801_phase25b_scheduling_domain',
  },
  {
    up: migration_20260802_phase26b1_active_proposal_integrity.up,
    down: migration_20260802_phase26b1_active_proposal_integrity.down,
    name: '20260802_phase26b1_active_proposal_integrity',
  },
  {
    up: migration_20260803_phase26b1_active_unique_index.up,
    down: migration_20260803_phase26b1_active_unique_index.down,
    name: '20260803_phase26b1_active_unique_index',
  },
  {
    up: migration_20260804_phase26c_calendar_write_fields.up,
    down: migration_20260804_phase26c_calendar_write_fields.down,
    name: '20260804_phase26c_calendar_write_fields',
  },
  {
    up: migration_20260805_phase26c1_timeline_source_module_work.up,
    down: migration_20260805_phase26c1_timeline_source_module_work.down,
    name: '20260805_phase26c1_timeline_source_module_work',
  },
  {
    up: migration_20260806_phase27a_calendar_sync_fields.up,
    down: migration_20260806_phase27a_calendar_sync_fields.down,
    name: '20260806_phase27a_calendar_sync_fields',
  },
  {
    up: migration_20260807_phase28b_sales_leads_estimated_mrr_column.up,
    down: migration_20260807_phase28b_sales_leads_estimated_mrr_column.down,
    name: '20260807_phase28b_sales_leads_estimated_mrr_column',
  },
  {
    up: migration_20260712_phase29c_reporting_provider_connections.up,
    down: migration_20260712_phase29c_reporting_provider_connections.down,
    name: '20260712_phase29c_reporting_provider_connections',
  },
  {
    up: migration_20260713_phase31c_reporting_facts.up,
    down: migration_20260713_phase31c_reporting_facts.down,
    name: '20260713_phase31c_reporting_facts',
  },
  {
    up: migration_20260713_phase32b_google_ads_customer_fields.up,
    down: migration_20260713_phase32b_google_ads_customer_fields.down,
    name: '20260713_phase32b_google_ads_customer_fields',
  },
  {
    up: migration_20260714_phase33a_reporting_automation.up,
    down: migration_20260714_phase33a_reporting_automation.down,
    name: '20260714_phase33a_reporting_automation',
  },
  {
    up: migration_20260714_phase33a1_reporting_scheduler_reliability.up,
    down: migration_20260714_phase33a1_reporting_scheduler_reliability.down,
    name: '20260714_phase33a1_reporting_scheduler_reliability',
  },
  {
    up: migration_20260714_phase33a2_reporting_sync_state_foreign_key.up,
    down: migration_20260714_phase33a2_reporting_sync_state_foreign_key.down,
    name: '20260714_phase33a2_reporting_sync_state_foreign_key',
  },
  {
    up: migration_20260714_phase34a_client_launch_drafts.up,
    down: migration_20260714_phase34a_client_launch_drafts.down,
    name: '20260714_phase34a_client_launch_drafts',
  },
  {
    up: migration_20260714_phase34b_client_inventory_vehicles.up,
    down: migration_20260714_phase34b_client_inventory_vehicles.down,
    name: '20260714_phase34b_client_inventory_vehicles',
  },
  {
    up: migration_20260714_phase34d_website_workspace_client_requests.up,
    down: migration_20260714_phase34d_website_workspace_client_requests.down,
    name: '20260714_phase34d_website_workspace_client_requests',
  },
  {
    up: migration_20260808_phase35a_client_plans_entitlements.up,
    down: migration_20260808_phase35a_client_plans_entitlements.down,
    name: '20260808_phase35a_client_plans_entitlements',
  },
  {
    up: migration_20260809_phase35b_client_upgrade_requests.up,
    down: migration_20260809_phase35b_client_upgrade_requests.down,
    name: '20260809_phase35b_client_upgrade_requests',
  },
  {
    up: migration_20260721_phase36a_commercial_agreements.up,
    down: migration_20260721_phase36a_commercial_agreements.down,
    name: '20260721_phase36a_commercial_agreements',
  },
  {
    up: migration_20260721_phase37g_billing_configuration.up,
    down: migration_20260721_phase37g_billing_configuration.down,
    name: '20260721_phase37g_billing_configuration',
  },
  {
    up: migration_20260721_phase37i_stripe_customer_mapping.up,
    down: migration_20260721_phase37i_stripe_customer_mapping.down,
    name: '20260721_phase37i_stripe_customer_mapping',
  },
  {
    up: migration_20260724_phase38a_staff_experience.up,
    down: migration_20260724_phase38a_staff_experience.down,
    name: '20260724_phase38a_staff_experience',
  },
  {
    up: migration_20260724_phase38b_daily_staff_plan.up,
    down: migration_20260724_phase38b_daily_staff_plan.down,
    name: '20260724_phase38b_daily_staff_plan',
  },
  {
    up: migration_20260724_phase38c_staff_help_requests.up,
    down: migration_20260724_phase38c_staff_help_requests.down,
    name: '20260724_phase38c_staff_help_requests',
  },
  {
    up: migration_20260724_phase38d_staff_help_intelligence.up,
    down: migration_20260724_phase38d_staff_help_intelligence.down,
    name: '20260724_phase38d_staff_help_intelligence',
  },
  {
    up: migration_20260727_phase3_client_relationship_intelligence.up,
    down: migration_20260727_phase3_client_relationship_intelligence.down,
    name: '20260727_phase3_client_relationship_intelligence',
  },
  {
    up: migration_20260728_phase4_portal_client_memberships.up,
    down: migration_20260728_phase4_portal_client_memberships.down,
    name: '20260728_phase4_portal_client_memberships',
  },
  {
    up: migration_20260814_phase4_portal_identity_security.up,
    down: migration_20260814_phase4_portal_identity_security.down,
    name: '20260814_phase4_portal_identity_security',
  },
  {
    up: migration_20260810_website_audit_report_generator.up,
    down: migration_20260810_website_audit_report_generator.down,
    name: '20260810_website_audit_report_generator',
  },
  {
    up: migration_20260811_proposal_contract_builder.up,
    down: migration_20260811_proposal_contract_builder.down,
    name: '20260811_proposal_contract_builder',
  },
  {
    up: migration_20260812_proposal_lifecycle_package.up,
    down: migration_20260812_proposal_lifecycle_package.down,
    name: '20260812_proposal_lifecycle_package',
  },
  {
    up: migration_20260813_commercial_documents.up,
    down: migration_20260813_commercial_documents.down,
    name: '20260813_commercial_documents',
  },
  {
    up: migration_20260731_branded_client_monthly_reports.up,
    down: migration_20260731_branded_client_monthly_reports.down,
    name: '20260731_branded_client_monthly_reports',
  },
  {
    // Registered after latest applied migrations so production applies this last.
    // Filename date is calendar day of implementation (2026-08-03), not apply order.
    up: migration_20260803_junior_creator_assigned_tasks.up,
    down: migration_20260803_junior_creator_assigned_tasks.down,
    name: '20260803_junior_creator_assigned_tasks',
  },
  {
    // Connect C0 — code registration only; production apply/enablement not authorized.
    up: migration_20260815_phase6_connect_c0_foundation.up,
    down: migration_20260815_phase6_connect_c0_foundation.down,
    name: '20260815_phase6_connect_c0_foundation',
  },
  {
    up: migration_20260816_phase6_connect_c1_messaging.up,
    down: migration_20260816_phase6_connect_c1_messaging.down,
    name: '20260816_phase6_connect_c1_messaging',
  },
  {
    // Registered last so this new migration runs after every migration already in the index.
    up: migration_20260806_161412_junior_creator_shift_corrections.up,
    down: migration_20260806_161412_junior_creator_shift_corrections.down,
    name: '20260806_161412_junior_creator_shift_corrections',
  },
  {
    // Direct Agreement workflow — additive contract + commercial-document fields.
    // Local apply only until production migration is authorized.
    up: migration_20260817_direct_agreement_workflow.up,
    down: migration_20260817_direct_agreement_workflow.down,
    name: '20260817_direct_agreement_workflow',
  },
  {
    // External payment reconciliation — additive revenue-events enum values only.
    up: migration_20260818_external_payment_revenue_event_types.up,
    down: migration_20260818_external_payment_revenue_event_types.down,
    name: '20260818_external_payment_revenue_event_types',
  },
  {
    // Junior Creator timer safety — lastActivityAt + stopReason + automaticStopAt.
    up: migration_20260807_junior_creator_timer_safety.up,
    down: migration_20260807_junior_creator_timer_safety.down,
    name: '20260807_junior_creator_timer_safety',
  },
  {
    // Client Site Intelligence csi-v1-a — Client Site Event Registry (additive).
    // Local apply only until production migration is authorized. Not CRM / not PI meaning.
    up: migration_20260823_client_site_events.up,
    down: migration_20260823_client_site_events.down,
    name: '20260823_client_site_events',
  },
  {
    // CSI v1-b — operator-confirmed sale + commission lifecycle (additive).
    up: migration_20260824_csi_v1b_sale_commission.up,
    down: migration_20260824_csi_v1b_sale_commission.down,
    name: '20260824_csi_v1b_sale_commission',
  },
  {
    up: migration_20260825_client_service_assignments.up,
    down: migration_20260825_client_service_assignments.down,
    name: '20260825_client_service_assignments',
  },
  {
    // Inventory source identity — additive and registered only; production apply requires approval.
    up: migration_20260809_client_inventory_source_identity.up,
    down: migration_20260809_client_inventory_source_identity.down,
    name: '20260809_client_inventory_source_identity',
  },
  {
    // QR Generator V1 — metadata-only qr_codes collection (no image blobs).
    // Local apply only until production migration is authorized.
    up: migration_20260826_qr_codes.up,
    down: migration_20260826_qr_codes.down,
    name: '20260826_qr_codes',
  },
  {
    // Revenue Pipeline foundation — research intake enrichment + sales opportunity linkage.
    // Additive only. Local apply until production migration is authorized.
    // Production may surface Payload batch=-1 confirm; do not auto-answer.
    up: migration_20260827_revenue_pipeline_foundation.up,
    down: migration_20260827_revenue_pipeline_foundation.down,
    name: '20260827_revenue_pipeline_foundation',
  },
  {
    // Research Desk qualification — grade + rejectReason + qualificationEvidence.
    // Additive only. No backfill. Existing research leads remain valid with nulls.
    up: migration_20260828_research_lead_qualification.up,
    down: migration_20260828_research_lead_qualification.down,
    name: '20260828_research_lead_qualification',
  },
  {
    // Acquisition & Lead Operations Phase 1 — inbound → sales-leads provenance.
    // Additive only. Local apply until production migration is authorized.
    // No historical backfill of source relationships.
    up: migration_20260829_acquisition_inbound_sales_promotion.up,
    down: migration_20260829_acquisition_inbound_sales_promotion.down,
    name: '20260829_acquisition_inbound_sales_promotion',
  },
  {
    // Managed Client Lead Operations Phase 2 — client-inquiries ledger.
    // Additive only. Local apply until production migration is authorized.
    // Never writes into sales-leads. No commission columns.
    up: migration_20260830_managed_client_lead_operations.up,
    down: migration_20260830_managed_client_lead_operations.down,
    name: '20260830_managed_client_lead_operations',
  },
  {
    // Sales closed-loop V1 — lost reason on sales-leads.
    // Additive only. Local apply until production migration is authorized.
    up: migration_20260831_sales_closed_loop_v1.up,
    down: migration_20260831_sales_closed_loop_v1.down,
    name: '20260831_sales_closed_loop_v1',
  },
  {
    // Proposal operator Mark as Sent evidence. Additive JSON only.
    // No backfill. Do not apply to production until authorized.
    up: migration_20260901_proposal_manual_delivery.up,
    down: migration_20260901_proposal_manual_delivery.down,
    name: '20260901_proposal_manual_delivery',
  },
  {
    // Opportunity Intelligence V1 — six structured research-leads fields.
    // Additive only. No backfill. Local apply until production migration is authorized.
    up: migration_20260902_research_lead_opportunity_intelligence.up,
    down: migration_20260902_research_lead_opportunity_intelligence.down,
    name: '20260902_research_lead_opportunity_intelligence',
  },
  {
    // Client portal website editor doorway URL on client-infrastructure.
    up: migration_20260903_client_infrastructure_website_editor_url.up,
    down: migration_20260903_client_infrastructure_website_editor_url.down,
    name: '20260903_client_infrastructure_website_editor_url',
  },
  {
    // KXD first-party acquisition evidence on website intake records.
    // Additive, nullable, and intentionally not backfilled.
    up: migration_20260912_kxd_acquisition_persistence.up,
    down: migration_20260912_kxd_acquisition_persistence.down,
    name: '20260912_kxd_acquisition_persistence',
  },
  {
    // Mission 01: media_vault capability + drives_experience on assignments.
    up: migration_20260916_mission01_capability_bridge.up,
    down: migration_20260916_mission01_capability_bridge.down,
    name: '20260916_mission01_capability_bridge',
  },
  {
    // Mission 003B: commercial classification + hosting renewal/auto-charge readiness
    // + sales-activity commercial memory types. Additive only — no amount invention.
    up: migration_20260916_mission03b_commercial_foundation.up,
    down: migration_20260916_mission03b_commercial_foundation.down,
    name: '20260916_mission03b_commercial_foundation',
  },
  {
    // Primal Phase 1 Lead Command foundation — client-locations collection +
    // additive client-inquiries fields (follow-up, UTM/gclid/keyword, lost
    // reason, won revenue/program, location, assigned portal owner).
    // Additive only. Local apply until production migration is authorized.
    up: migration_20261002_primal_phase1_lead_command_foundation.up,
    down: migration_20261002_primal_phase1_lead_command_foundation.down,
    name: '20261002_primal_phase1_lead_command_foundation',
  },
  {
    // Primal inventory: reuse durable public source photography without Blob copies.
    up: migration_20261003_client_inventory_referenced_media.up,
    down: migration_20261003_client_inventory_referenced_media.down,
    name: '20261003_client_inventory_referenced_media',
  },
  {
    up: migration_20261003_client_calendar_events.up,
    down: migration_20261003_client_calendar_events.down,
    name: '20261003_client_calendar_events',
  },
  {
    // Partner Portal Phase 1 — partner access mode, referrals, earnings, booking.
    // Additive only. Does not mutate CES, client entitlements, or client-inquiries.
    // Local apply until production migration is authorized.
    up: migration_20261004_partner_portal_phase1.up,
    down: migration_20261004_partner_portal_phase1.down,
    name: '20261004_partner_portal_phase1',
  },
  {
    // Partner Portal Phase 1.1 — notes, earnings ledger, calendar bookings, policy.
    // Additive only. Local apply until production migration is authorized.
    up: migration_20261005_partner_portal_phase1_1.up,
    down: migration_20261005_partner_portal_phase1_1.down,
    name: '20261005_partner_portal_phase1_1',
  },
  {
    // Partner Portal Phase 3 — private partner invitations + invited profile status.
    // Additive only. Local apply until production migration is authorized.
    up: migration_20261007_partner_portal_phase3_invitations.up,
    down: migration_20261007_partner_portal_phase3_invitations.down,
    name: '20261007_partner_portal_phase3_invitations',
  },
  {
    // Partner Portal Phase 4 — Network directory profiles + selected work showcase.
    // Additive only. Local apply until production migration is authorized.
    up: migration_20261008_partner_portal_phase4_network_directory.up,
    down: migration_20261008_partner_portal_phase4_network_directory.down,
    name: '20261008_partner_portal_phase4_network_directory',
  },
  {
    // Staff client assignments + business_development_specialist enum value.
    up: migration_20261016_staff_client_assignments.up,
    down: migration_20261016_staff_client_assignments.down,
    name: '20261016_staff_client_assignments',
  },
  {
    // Work Management R1 — acceptance criteria on work (nullable).
    up: migration_20261018_work_acceptance_criteria.up,
    down: migration_20261018_work_acceptance_criteria.down,
    name: '20261018_work_acceptance_criteria',
  },
  {
    // Phase 2A — staff client notes for My Clients.
    up: migration_20261019_phase2a_staff_client_notes.up,
    down: migration_20261019_phase2a_staff_client_notes.down,
    name: '20261019_phase2a_staff_client_notes',
  },
  {
    // Release A — staff document templates, assignments, private files.
    up: migration_20261020_staff_documents_release_a.up,
    down: migration_20261020_staff_documents_release_a.down,
    name: '20261020_staff_documents_release_a',
  },
  {
    // Release B Phase 1 — signing modes, dual-signature evidence, execution states.
    up: migration_20261021_staff_documents_release_b_phase1.up,
    down: migration_20261021_staff_documents_release_b_phase1.down,
    name: '20261021_staff_documents_release_b_phase1',
  },
  {
    // Staff Sales Development Phase 1 — staff attribution on sales-leads.
    up: migration_20261022_staff_sales_development_phase1.up,
    down: migration_20261022_staff_sales_development_phase1.down,
    name: '20261022_staff_sales_development_phase1',
  },
  {
    // V1.4 B1 — staff time punch ledger, shifts, payroll schedule foundation.
    up: migration_20261023_staff_time_b1_foundation.up,
    down: migration_20261023_staff_time_b1_foundation.down,
    name: '20261023_staff_time_b1_foundation',
  },
  {
    // Staff document template operator workflow — provenance, versioning, legal review.
    up: migration_20261024_staff_document_template_operator_workflow.up,
    down: migration_20261024_staff_document_template_operator_workflow.down,
    name: '20261024_staff_document_template_operator_workflow',
  },
  {
    // V1-STAFF-004 — pay period review workflow (not payroll execution).
    up: migration_20261025_staff_pay_period_reviews.up,
    down: migration_20261025_staff_pay_period_reviews.down,
    name: '20261025_staff_pay_period_reviews',
  },
  {
    // Employee time/pay acknowledgments and correction requests (not payroll execution).
    up: migration_20261101_staff_time_pay_requests.up,
    down: migration_20261101_staff_time_pay_requests.down,
    name: '20261101_staff_time_pay_requests',
  },
  {
    // Owner-approved historical duration records (no fabricated Time Clock punches).
    up: migration_20261102_staff_pay_historical_entries.up,
    down: migration_20261102_staff_pay_historical_entries.down,
    name: '20261102_staff_pay_historical_entries',
  },
  {
    // External wage payment ledger — entry-level allocations (not payroll execution).
    up: migration_20261109_staff_wage_external_payments.up,
    down: migration_20261109_staff_wage_external_payments.down,
    name: '20261109_staff_wage_external_payments',
  },
  {
    // Partial wage allocations, rounding true-ups, declared payment excess tracking.
    up: migration_20261201_staff_wage_partial_allocations.up,
    down: migration_20261201_staff_wage_partial_allocations.down,
    name: '20261201_staff_wage_partial_allocations',
  },
  {
    // Employee advances (non-wage), repayments tracked separately from payroll.
    up: migration_20261202_staff_employee_advances.up,
    down: migration_20261202_staff_employee_advances.down,
    name: '20261202_staff_employee_advances',
  },
  {
    up: migration_20261203_staff_cash_disbursements.up,
    down: migration_20261203_staff_cash_disbursements.down,
    name: '20261203_staff_cash_disbursements',
  },
  {
    up: migration_20261203_sales_intelligence_s2_s3_radar.up,
    down: migration_20261203_sales_intelligence_s2_s3_radar.down,
    name: '20261203_sales_intelligence_s2_s3_radar',
  },
  {
    up: migration_20261205_sales_stage_b_c_closure.up,
    down: migration_20261205_sales_stage_b_c_closure.down,
    name: '20261205_sales_stage_b_c_closure',
  },
  {
    up: migration_20261209_sales_prospect_suppressions.up,
    down: migration_20261209_sales_prospect_suppressions.down,
    name: '20261209_sales_prospect_suppressions',
  },
  {
    up: migration_20261212_sales_leads_intelligence_qualification_fields.up,
    down: migration_20261212_sales_leads_intelligence_qualification_fields.down,
    name: '20261212_sales_leads_intelligence_qualification_fields',
  },
  {
    // Platform Economics V1 — founder-only valuation snapshots.
    up: migration_20261027_platform_economics_snapshots.up,
    down: migration_20261027_platform_economics_snapshots.down,
    name: '20261027_platform_economics_snapshots',
  },
  {
    // Phase 17 M2 — project inquiry intake attribution columns.
    up: migration_20261028_phase17_project_inquiry_attribution.up,
    down: migration_20261028_phase17_project_inquiry_attribution.down,
    name: '20261028_phase17_project_inquiry_attribution',
  },
  {
    // Staff Sales — staff recording attribution on sales-activities.
    up: migration_20261029_staff_sales_activity_staff_recording.up,
    down: migration_20261029_staff_sales_activity_staff_recording.down,
    name: '20261029_staff_sales_activity_staff_recording',
  },
  {
    // Primal client calendar — Track day event type for portal editing.
    up: migration_20261112_client_calendar_event_type_track_day.up,
    down: migration_20261112_client_calendar_event_type_track_day.down,
    name: '20261112_client_calendar_event_type_track_day',
  },
  {
    // Primal client calendar — optional registration and service prices (USD cents).
    up: migration_20261116_client_calendar_event_pricing.up,
    down: migration_20261116_client_calendar_event_pricing.down,
    name: '20261116_client_calendar_event_pricing',
  },
  {
    // Primal evtreg / Stripe receipt columns on client_inquiries.
    // Local apply until production migration is authorized.
    up: migration_20261117_client_inquiries_registration_payment.up,
    down: migration_20261117_client_inquiries_registration_payment.down,
    name: '20261117_client_inquiries_registration_payment',
  },
];
