/* =====================================================================
   McGEORGE WEBSITE SETTINGS
   This is the only file to open when an address changes.
   ===================================================================== */
window.MCG_SITE = {

  /* FILES
     Web address of the folder that holds css, js, images and fonts on the live site. */
  files: "/mcgeorge_website/static/",

  /* PRODUCT WEBSITES
     Paste each product's own website address between the quotes.
     While an address is empty, its "View" button on the Products page stays
     hidden, and every other link to that product opens the Products page. */
  products: {
    asmartfarm: "https://asmartfarm.com/",
    workmerate: "",   /* WorkMerate ERP Suite */
    ememo:      "",   /* E-memo */
    mcsport:    "",   /* McSport */
    mclearnms:  "",   /* McLearnms */
    welledge:   ""    /* WellEdge Technologies (HDS, OMNISCIENT, OPTITRACK, DRILLUM) */
  },

  /* SOCIAL MEDIA PAGES */
  social: {
    facebook:  "https://www.facebook.com/share/14W7h4ENRpE/",
    x:         "https://x.com/mcgeorge_ltd",
    linkedin:  "https://www.linkedin.com/company/mcgeorge-consulting-ltd",
    instagram: "https://www.instagram.com/mcgeorge_consulting_ltd",
    tiktok:    "https://www.tiktok.com/@mcgeorge.consulti"
  },

  /* CAREERS PLATFORM
     jobsAddress:  where the list of open jobs is read from (see the handover note).
                   While it is empty, the sample jobs in js/jobs-sample.js are used
                   in the preview only, and the live site shows "no open roles".
     applyAddress: the platform's page for applications. A job can also carry its
                   own "apply" address, which is used first. */
  careers: {
    jobsAddress:  "",
    applyAddress: ""
  },

  /* FORMS
     Where each form is sent. While an address is empty, the preview goes on to the
     thank-you page, and the live site tells the visitor the form was not sent.
     On Odoo with the CRM app:          contact and training  "/website/form/crm.lead"
     On Odoo with the Recruitment app:  application           "/website/form/hr.applicant"
     The answers are renamed to Odoo's field names automatically. */
  forms: {
    contact:     "",
    application: "",
    training:    ""
  }
};
