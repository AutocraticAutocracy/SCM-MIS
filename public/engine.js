/* Purchase MIS engine: reads FOCUS exports / filled templates, builds one snapshot.
   Runs in the browser (window.PMIS) and in Node (module.exports) so the seed and the page agree. */
(function (root) {
  'use strict';
  var XLSX = root.XLSX || (typeof require !== 'undefined' ? require('xlsx') : null);

  // ---------- template / report catalogue ----------
  // kind: 'focus' = a FOCUS export, read as-is; 'extra' = data FOCUS does not export yet.
  var T = [
    { id: 'MONTH', kind: 'focus', name: 'Purchase Summary – Monthly Trend', file: 'Purchase_Summary_Monthly_Trend', heads: ['Dashboard', 'H01', 'H09'],
      sig: ['Month Status', 'No. of POs'],
      cols: [['Sl No', 'n', 0, '1'], ['Month', 't', 1, 'Apr-2026', 'Month as Mmm-YYYY'], ['Month Status', 't', 0, 'Full month', 'Full month / Partial month'], ['Order Type', 't', 1, 'Domestic', 'Domestic, Import, Capex, Job work, All types'],
        ['No. of POs', 'n', 1, '252'], ['PO Lines', 'n', 0, '1222'], ['Vendors', 'n', 0, '90'], ['Items', 'n', 0, '765'], ['PO Value before tax (Rs)', 'n', 1, '20234712.54'], ['Tax and Charges (Rs)', 'n', 0, '3141310.01'],
        ['PO Value incl. tax (Rs)', 'n', 0, '23376022.55'], ['Received (MRN) Value (Rs)', 'n', 1, '19435431.76'], ['Purchase Return Value (Rs)', 'n', 0, ''], ['Net Received Value (Rs)', 'n', 0, '19435431.76'],
        ['Change vs Previous Month %', 'n', 0, ''], ['Change vs Same Month Last Year %', 'n', 0, ''], ['FY Cumulative PO Value (Rs)', 'n', 0, '20234712.54']] },
    { id: 'FAMILY', kind: 'focus', name: 'Purchase Summary – Item Family-wise', file: 'Purchase_Summary_Item_Family_wise', heads: ['H01'],
      sig: ['Level', 'Family I1', 'Previous Period PO Value (Rs)'],
      cols: [['Sl No', 'n', 0, '1'], ['Level', 't', 1, 'I1', 'I1, I2 or I3'], ['Family I1', 't', 1, 'Raw Material Family'], ['Family I2', 't', 0, 'Bought Out Family'], ['Family I3', 't', 0, 'BOC Chains Family'], ['Family', 't', 0, ''],
        ['PO Value before tax (Rs)', 'n', 1, '128578224.68'], ['Share of Total %', 'n', 0, '48.24'], ['Cumulative %', 'n', 0, '48.24'], ['POs', 'n', 0, '2409'], ['PO Lines', 'n', 0, '10716'], ['Vendors', 'n', 0, '283'], ['Items', 'n', 0, '2783'],
        ['Average PO Line Value (Rs)', 'n', 0, '11998.71'], ['Received (MRN) Value (Rs)', 'n', 0, '100940518.03'], ['Previous Period PO Value (Rs)', 'n', 1, '53543988.92'], ['Change vs Previous Period %', 'n', 0, '140.1'], ['Top Vendor', 't', 0, 'QINGDAO RELONG TECHNOLOGY CO.,LTD'], ['Top Vendor Share %', 'n', 0, '17.4']] },
    { id: 'DOMIMP', kind: 'focus', name: 'Domestic vs Import Summary', file: 'Domestic_vs_Import_Summary', heads: ['Dashboard', 'H02'],
      sig: ['Order Type', 'Currency', 'Value in Currency'],
      cols: [['Sl No', 'n', 0, '1'], ['Order Type', 't', 1, 'Domestic', 'Domestic, Import, Capex, Job work, Total'], ['Currency', 't', 1, 'INR'], ['POs', 'n', 1, '1573'], ['PO Lines', 'n', 0, '6940'], ['Vendors', 'n', 1, '201'], ['Items', 'n', 0, '2280'],
        ['PO Value before tax (Rs)', 'n', 1, '138675494.79'], ['Share of Total %', 'n', 0, '79.24'], ['Value in Currency', 'n', 0, '138675494.79'], ['Average Exchange Rate (Rs per unit)', 'n', 0, '1'], ['Average PO Value (Rs)', 'n', 0, '88159.88'],
        ['Items Bought Both Domestic and Import', 'n', 0, '14'], ['Value of Those Items (Rs)', 'n', 0, '1095829'], ['Top Vendor', 't', 1, 'MGB MOTOR AND AUTO AGENCIES PVT LTD'], ['Top Vendor Share %', 'n', 1, '11.4']] },
    { id: 'VENDOR', kind: 'focus', name: 'Vendor-wise Purchase Ranking', file: 'Vendor_wise_Purchase_Ranking', heads: ['H02', 'H03', 'H05', 'H06'],
      sig: ['Vendor Name', 'Credit Days (master)'],
      cols: [['Rank', 'n', 0, '1'], ['Vendor Code', 't', 0, '003-02-01-02-00133'], ['Vendor Name', 't', 1, 'QINGDAO RELONG TECHNOLOGY CO.,LTD'], ['SPOC', 't', 1, 'Surendra Nadh Maddula'], ['Domestic (Rs)', 'n', 1, ''], ['Import (Rs)', 'n', 1, '19041376.75'],
        ['Capex (Rs)', 'n', 0, ''], ['Job Work (Rs)', 'n', 0, ''], ['Total PO Value before tax (Rs)', 'n', 1, '19041376.75'], ['Share of Total %', 'n', 0, '10.88'], ['Cumulative %', 'n', 0, '10.88'], ['POs', 'n', 1, '8'], ['PO Lines', 'n', 0, '52'],
        ['Items', 'n', 0, '30'], ['Families', 'n', 1, '2'], ['Received (MRN) Value (Rs)', 'n', 0, ''], ['Credit Days (master)', 'n', 1, '30', 'Agreed credit days; leave blank only for cash vendors'], ['First PO Date', 'd', 1, '27/04/2026'], ['Last PO Date', 'd', 0, '19/11/2026'], ['Vendor Status', 't', 1, 'Existing', 'New or Existing']] },
    { id: 'PROJECT', kind: 'focus', name: 'Purchase Summary – Project-wise', file: 'Purchase_Summary_Project_wise', heads: ['H01', 'H09'],
      sig: ['SubCenter I', 'Pending Delivery Value (Rs)'],
      cols: [['Sl No', 'n', 0, '1'], ['SubCenter I', 't', 1, 'Inventory', 'Inventory = bought for stock; otherwise the project / product'], ['SubCenter II (MO)', 't', 0, 'Inventory Stock'], ['POs', 'n', 0, '345'], ['PO Lines', 'n', 0, '785'], ['Items', 'n', 0, '490'], ['Vendors', 'n', 0, '106'],
        ['Domestic (Rs)', 'n', 0, '89613719.14'], ['Import (Rs)', 'n', 0, '18477166.22'], ['Capex (Rs)', 'n', 0, ''], ['Job Work (Rs)', 'n', 0, '139335'], ['Total PO Value before tax (Rs)', 'n', 1, '108230220.36'], ['Share of Total %', 'n', 0, '61.85'],
        ['Pending Approval (Rs)', 'n', 0, ''], ['Received Value (Rs)', 'n', 1, '75154685.99'], ['Pending Delivery Value (Rs)', 'n', 1, '32479220.84'], ['Received % of Value', 'n', 0, '69.5'], ['Top Vendor', 't', 0, 'MGB MOTOR AND AUTO AGENCIES PVT LTD'], ['Top Vendor Share %', 'n', 0, '14.6']] },
    { id: 'DEPT', kind: 'focus', name: 'Department-wise Purchase and Consumption', file: 'Department_wise_Purchase_and_Consumption', heads: ['H03'],
      sig: ['Department', 'Purchased less Consumed (Rs)'],
      cols: [['Sl No', 'n', 0, '1'], ['Department', 't', 1, 'Prod Line-1'], ['Family I1', 't', 0, 'Raw Material Family'], ['Family I2', 't', 0, 'Bought Out Family'], ['Family I3', 't', 0, 'BOC Chains Family'], ['Items', 'n', 0, '19'],
        ['PO Value (Rs)', 'n', 1, '887113.21'], ['Received Value (Rs)', 'n', 0, '887112.8'], ['Consumed vs BOM (Rs)', 'n', 0, '6630447.04'], ['Consumed Ad hoc (Rs)', 'n', 0, '2697.72'], ['Total Consumed (Rs)', 'n', 1, '6633144.76'],
        ['Consumed % of PO Value', 'n', 0, '747.7'], ['Purchased less Consumed (Rs)', 'n', 0, '5746031.55'], ['Share of Total PO %', 'n', 0, '0.52'], ['Share of Total Consumed %', 'n', 0, '21.41'], ['Remark', 't', 0, '']] },
    { id: 'STOCK', kind: 'focus', name: 'Purchased vs Consumed', file: 'Purchased_vs_Consumed', heads: ['H01', 'H03', 'H05', 'H11'],
      keep: ['Item Code', 'Item Name', 'Family I1', 'Item Group', 'Unit', 'Opening Qty', 'Received Qty', 'Received Value (Rs)', 'Consumed vs BOM Value (Rs)', 'Consumed Ad hoc Value (Rs)', 'Total Consumed Qty', 'Total Consumed Value (Rs)', 'Closing Stock Qty', 'Closing Stock Value (Rs)', 'Avg Monthly Use', 'Days of Cover', 'Stock Status'],
      sig: ['Stock Status', 'Days of Cover'],
      cols: [['Sl No', 'n', 0, '1'], ['Item Code', 't', 1, '1BCCHCCP02W1000L60000SS304'], ['Item Name', 't', 1, 'Honeycomb Conveyor with roller chain'], ['Family I1', 't', 1, 'Raw Material Family'], ['Item Group', 't', 0, 'Chains Conveyor Family'], ['Unit', 't', 1, 'MTR'],
        ['Opening Qty', 'n', 0, '66'], ['Received Qty', 'n', 1, '319.5'], ['Received Value (Rs)', 'n', 1, '6567499.79'], ['Consumed vs BOM Qty', 'n', 0, '300.5'], ['Consumed vs BOM Value (Rs)', 'n', 1, '4723269.12'], ['Consumed Ad hoc Qty', 'n', 0, ''],
        ['Consumed Ad hoc Value (Rs)', 'n', 1, ''], ['Total Consumed Qty', 'n', 0, '300.5'], ['Total Consumed Value (Rs)', 'n', 1, '4723269.12'], ['Ad hoc Share of Consumed %', 'n', 0, ''], ['Closing Stock Qty', 'n', 0, '118'],
        ['Closing Stock Value (Rs)', 'n', 1, '3251634.81'], ['Consumed % of Available', 'n', 0, '78'], ['Avg Monthly Use', 'n', 0, '39.09'], ['Days of Cover', 'n', 0, '92'], ['Stock Status', 't', 1, 'Cover 3-12 months', 'Cover under 3 months, Cover 3-12 months, Cover over 1 year, Not used in period, No stock']] },
    { id: 'PRICE', kind: 'focus', name: 'Item Price Variation', file: 'Item_Price_Variation', heads: ['H04', 'H08', 'H10'],
      sig: ['Increase %', 'Extra Cost (Rs)'],
      cols: [['Sl No', 'n', 0, '1'], ['Order Type', 't', 0, 'Domestic'], ['PO No', 't', 1, 'POD/26-27/0105'], ['PO Date', 'd', 1, '15/04/2026'], ['Vendor', 't', 1, 'LAXSUS INFRA PRIVATE LIMITED'], ['Vendor SPOC', 't', 1, 'Surendra Nadh Maddula'],
        ['Item Code', 't', 1, '6BTNHM005630HP0754WDR0540D'], ['Item Name', 't', 1, 'New Holland 5630'], ['Family I1', 't', 1, 'Trading'], ['Family I2', 't', 1, 'Tractors'], ['Immediate Group', 't', 0, 'Tractors'], ['Unit', 't', 1, 'NOS'], ['Currency', 't', 0, 'INR'],
        ['Quantity :', 'n', 1, '1'], ['Compared With Rate', 'n', 1, '1267858'], ['Compared With PO', 't', 0, 'POD/25-26/0828'], ['Compared With Date', 'd', 0, '04/09/2025'], ['Compared With Vendor', 't', 0, 'LAXSUS INFRA PRIVATE LIMITED'],
        ['New Rate', 'n', 1, '1428571'], ['Increase %', 'n', 1, '12.68'], ['Extra Cost (Rs)', 'n', 1, '160713'], ['Lowest Earlier Rate', 'n', 1, '1267858'], ['Lowest Rate Vendor', 't', 0, ''], ['Lowest Rate Date', 'd', 0, ''], ['Increase vs Lowest %', 'n', 0, '12.68']] },
    { id: 'REGISTER', kind: 'focus', name: 'Purchase Register', file: 'Purchase_register', heads: ['H01', 'H02', 'H06', 'H10', 'H11'],
      keep: ['Date', 'Voucher', 'Party', 'BillNo', 'Item', 'Quantity', 'Gross', 'Gross#2', 'Name'],
      sig: ['Voucher', 'Party', 'Bill Date'],
      cols: [['Date', 'd', 1, '02/04/2026'], ['Voucher', 't', 1, 'PVD : PVD/26-27/0001', 'Voucher type before the colon: PVD domestic, PVI import purchase'], ['Party', 't', 1, 'Deepak Ispat'], ['Bill Date', 'd', 0, '02/04/2026'], ['BillNo', 't', 0, 'INV/26-27/135'],
        ['Gross', 'n', 0, '7166.66', 'Bill total'], ['Item', 't', 1, 'ERW Pipe-88.9x4'], ['Quantity', 'n', 1, '106'], ['Rate', 'n', 0, '67.61'], ['Gross', 'n', 1, '7166.66', 'Line value before GST'], ['CGST', 'n', 0, '645'], ['SGST', 'n', 0, '645'], ['IGST', 'n', 0, ''],
        ['Net amount', 'n', 0, '8456.66'], ['Name', 't', 0, 'OPEX', 'OPEX or CAPEX']] },
    // ---- data FOCUS does not export yet ----
    { id: 'VMASTER', kind: 'extra', name: 'Vendor Master Additions', file: 'Vendor_Master_Additions', heads: ['H02', 'H05', 'H06', 'H11'],
      sig: ['Approval Status', 'Credit Days Effective From'],
      cols: [['Vendor Code', 't', 1, '003-02-01-04-00361'], ['Vendor Name', 't', 1, 'MGB MOTOR AND AUTO AGENCIES PVT LTD'], ['Country', 't', 1, 'India'], ['Approval Status', 't', 1, 'Approved', 'Approved, Conditional, Pending, Blocked'],
        ['Approval Date', 'd', 0, '01/04/2026'], ['Approval Valid Until', 'd', 1, '31/03/2027'], ['Credit Days Agreed', 'n', 1, '45'], ['Credit Days Effective From', 'd', 1, '01/11/2026', 'One row per change keeps the history of credit terms'],
        ['Developed For Item Code', 't', 0, '', 'Item the new vendor was developed for'], ['Critical Vendor (Y/N)', 't', 0, 'Y'],
        ['Vendor Created Date', 'd', 0, '15/05/2026'], ['Requested By Department', 't', 0, 'Production'], ['Previous Credit Days', 'n', 0, '30', 'Credit days before this change, if known']] },
    { id: 'QC', kind: 'extra', name: 'GRN and QC Results', file: 'GRN_QC_Results', heads: ['Dashboard', 'H04', 'H07', 'H11'],
      sig: ['Accepted Qty', 'Rejected Qty'],
      cols: [['GRN No', 't', 1, 'MRND/26-27/0002'], ['GRN Date', 'd', 1, '02/04/2026'], ['PO No', 't', 1, 'POD/26-27/0001'], ['Vendor Name', 't', 1, 'Deepak Ispat'], ['SPOC', 't', 0, 'Mallikarjun'], ['Item Code', 't', 1, '1MSHMS#####T0003W1250L6300'],
        ['Item Name', 't', 0, '3 mm standard sheet'], ['Received Qty', 'n', 1, '100'], ['Accepted Qty', 'n', 1, '98'], ['Rejected Qty', 'n', 1, '2'], ['Rework Qty', 'n', 0, '0'], ['Rejected Value (Rs)', 'n', 0, '3400'],
        ['Rejection Reason', 't', 0, 'Dimension out of tolerance'], ['QC Cleared Date', 'd', 0, '03/04/2026']] },
    { id: 'MILESTONE', kind: 'extra', name: 'PO Milestones', file: 'PO_Milestones', heads: ['Dashboard', 'H04', 'H07', 'H09', 'H10'],
      sig: ['Committed Delivery Date', 'PO Date'],
      cols: [['PO No', 't', 1, 'POD/26-27/0001'], ['PO Line', 'n', 0, '1'], ['Vendor Name', 't', 1, 'Deepak Ispat'], ['SPOC', 't', 1, 'Mallikarjun'], ['Item Code', 't', 0, ''], ['Indent No', 't', 0, 'IND/26-27/0001'],
        ['Indent Date', 'd', 0, '28/03/2026'], ['PO Date', 'd', 1, '01/04/2026'], ['Approval Date', 'd', 0, '02/04/2026'], ['Acknowledged Date', 'd', 0, '03/04/2026'], ['Committed Delivery Date', 'd', 1, '10/04/2026'],
        ['Dispatch Date', 'd', 0, '08/04/2026'], ['GRN Date', 'd', 1, '11/04/2026', 'Blank while the PO is still open'], ['Status', 't', 0, 'Closed', 'Open, Part received, Pending approval, Closed, Cancelled'],
        ['Order Type', 't', 0, 'Domestic', 'Domestic, Import, Capex, Job work'], ['PO Value (Rs)', 'n', 0, '125000'], ['QC Cleared Date', 'd', 0, '12/04/2026'], ['Cancelled Reason', 't', 0, '']] },
    { id: 'INDENT', kind: 'extra', name: 'Indent Register', file: 'Indent_Register', heads: ['H01', 'H03', 'H09'],
      sig: ['Raising Department', 'Consuming Department'],
      cols: [['Indent No', 't', 1, 'IND/26-27/0001'], ['Indent Date', 'd', 1, '28/03/2026'], ['Raising Department', 't', 1, 'Stores'], ['Consuming Department', 't', 1, 'Prod Line-1'], ['Item Code', 't', 1, '1BCCHCCP02W1000L60000SS304'],
        ['Indent Qty', 'n', 1, '50'], ['Approved Qty', 'n', 0, '50'], ['Purpose', 't', 1, 'Production', 'Stock, Production, Project, Maintenance'], ['Project / MO', 't', 0, 'MO-373'], ['Emergency (Y/N)', 't', 1, 'N'], ['PO No', 't', 0, 'POD/26-27/0001'], ['Status', 't', 0, 'PO raised', 'Pending approval, Approved, PO raised, Cancelled'],
        ['Item Name', 't', 0, 'Honeycomb Conveyor with roller chain'], ['Required By Date', 'd', 0, '15/04/2026'], ['Estimated Value (Rs)', 'n', 0, '250000']] },
    { id: 'PAYABLES', kind: 'extra', name: 'Vendor Payables', file: 'Vendor_Payables', heads: ['H03'],
      sig: ['Invoice Due Date', 'Invoice Amount (Rs)'],
      cols: [['Vendor Name', 't', 1, 'Infra Base Tech Private Limited'], ['Invoice No', 't', 1, 'INV-2231'], ['Invoice Date', 'd', 1, '15/06/2026'], ['Invoice Due Date', 'd', 1, '15/07/2026'], ['Invoice Amount (Rs)', 'n', 1, '2650000'],
        ['Paid Amount (Rs)', 'n', 1, '0'], ['Payment Date', 'd', 0, ''], ['As Of Date', 'd', 1, '20/11/2026', 'Date of the extract; same on every row']] },
    { id: 'IMASTER', kind: 'extra', name: 'Item Master Additions', file: 'Item_Master_Additions', heads: ['H01', 'H05', 'H06', 'H07'],
      sig: ['Item Created Date', 'Standard Lead Time (days)'],
      cols: [['Item Code', 't', 1, '1BCCHCCP02W1000L60000SS304'], ['Item Name', 't', 0, 'Honeycomb Conveyor with roller chain'], ['Family I4', 't', 0, 'Conveyor chain 1000 mm'], ['Item Created Date', 'd', 1, '12/05/2026'], ['Created By', 't', 0, 'Mallikarjun'],
        ['Requesting Department', 't', 0, 'R&D'], ['Critical Item (Y/N)', 't', 1, 'Y'], ['Standard Lead Time (days)', 'n', 1, '21']] },
    { id: 'EVAL', kind: 'extra', name: 'Vendor Evaluation', file: 'Vendor_Evaluation', heads: ['H04'],
      sig: ['Quality Score (35)', 'Delivery Score (30)'],
      cols: [['Period', 't', 1, 'Q2 FY 2026-27'], ['Vendor Name', 't', 1, 'Deepak Ispat'], ['SPOC', 't', 0, 'Mallikarjun'], ['Quality Score (35)', 'n', 1, '31'], ['Delivery Score (30)', 'n', 1, '24'], ['Price Score (20)', 'n', 1, '16'],
        ['Service Score (10)', 'n', 1, '8'], ['Terms Score (5)', 'n', 1, '4'], ['Remarks', 't', 0, '']] },
    { id: 'PRICEHIST', kind: 'extra', name: 'PO Rate History', file: 'PO_Rate_History', heads: ['H01', 'H04', 'H08', 'H10'],
      sig: ['Rate (Rs)', 'PO No', 'Item Code', 'PO Date'],
      cols: [['PO No', 't', 1, 'POD/26-27/0105'], ['PO Date', 'd', 1, '15/04/2026'], ['Order Type', 't', 0, 'Domestic'], ['Vendor', 't', 1, 'LAXSUS INFRA PRIVATE LIMITED'], ['SPOC', 't', 0, 'Surendra Nadh Maddula'],
        ['Item Code', 't', 1, '6BTNHM005630HP0754WDR0540D'], ['Item Name', 't', 1, 'New Holland 5630'], ['Family I1', 't', 0, 'Trading'], ['Unit', 't', 0, 'NOS'], ['Quantity', 'n', 1, '1'], ['Rate (Rs)', 'n', 1, '1428571', 'Rate in rupees per unit, every PO line (rises and falls)']] },
    { id: 'QUOTE', kind: 'extra', name: 'Quotation Comparison', file: 'Quotation_Comparison', heads: ['H04', 'H08', 'H10'],
      sig: ['RFQ No', 'Quoted Rate (Rs)'],
      cols: [['RFQ No', 't', 1, 'RFQ/26-27/0012'], ['RFQ Date', 'd', 1, '02/05/2026'], ['Item Code', 't', 0, '1MSHMS#####T0003W1250L6300'], ['Item Name', 't', 1, '3 mm standard sheet'], ['Vendor Name', 't', 1, 'Deepak Ispat'], ['SPOC', 't', 0, 'Mallikarjun'],
        ['Quantity', 'n', 1, '500'], ['First Quoted Rate (Rs)', 'n', 0, '72', 'Opening quote before negotiation'], ['Quoted Rate (Rs)', 'n', 1, '68', 'Final quote'], ['Selected (Y/N)', 't', 1, 'Y'], ['PO No', 't', 0, 'POD/26-27/0140'], ['PO Rate (Rs)', 'n', 0, '68']] },
    { id: 'BUDGET', kind: 'extra', name: 'Purchase Budget', file: 'Purchase_Budget', heads: ['H09', 'H10'],
      sig: ['Budget (Rs)'],
      cols: [['Month', 't', 1, 'Apr-2026', 'Month as Mmm-YYYY'], ['Department', 't', 0, 'Prod Line-1'], ['Family I1', 't', 0, 'Raw Material Family'], ['Project', 't', 0, ''], ['Budget (Rs)', 'n', 1, '15000000']] },
    { id: 'ISSUES', kind: 'extra', name: 'Material Issues to Production', file: 'Material_Issues', heads: ['H03', 'H12'],
      sig: ['Issue No', 'Issue Value (Rs)'],
      cols: [['Issue No', 't', 1, 'ISS/26-27/0101'], ['Issue Date', 'd', 1, '05/04/2026'], ['Item Code', 't', 0, '1BCCHCCP02W1000L60000SS304'], ['Item Name', 't', 1, 'Honeycomb Conveyor with roller chain'], ['Family I1', 't', 0, 'Raw Material Family'],
        ['Department', 't', 1, 'Prod Line-1'], ['Production Order / MO', 't', 0, 'MO-373'], ['Project', 't', 0, 'BC 2000'], ['Issue Qty', 'n', 1, '12'], ['Issue Value (Rs)', 'n', 1, '186000'], ['Against BOM (Y/N)', 't', 0, 'Y']] },
    { id: 'STOCKAGE', kind: 'extra', name: 'Stock Ageing by Warehouse', file: 'Stock_Ageing_by_Warehouse', heads: ['H03', 'H11', 'H12'],
      sig: ['Warehouse', 'Last Receipt Date'],
      cols: [['Warehouse', 't', 1, 'Main Stores'], ['Item Code', 't', 1, '1BCCHCCP02W1000L60000SS304'], ['Item Name', 't', 0, 'Honeycomb Conveyor with roller chain'], ['Family I1', 't', 0, 'Raw Material Family'],
        ['Closing Qty', 'n', 1, '118'], ['Closing Value (Rs)', 'n', 1, '3251634.81'], ['Last Receipt Date', 'd', 1, '12/10/2026'], ['Last Issue Date', 'd', 0, '02/11/2026'], ['As Of Date', 'd', 1, '20/11/2026', 'Date of the extract; same on every row']] },
    { id: 'EXPENSE', kind: 'extra', name: 'Logistics and Operations Expenses', file: 'Logistics_and_Operations_Expenses', heads: ['H10', 'H12'],
      sig: ['Expense Head', 'Amount (Rs)'],
      cols: [['Month', 't', 1, 'Apr-2026', 'Month as Mmm-YYYY'], ['Expense Head', 't', 1, 'Freight inward', 'Freight inward, Freight outward, Customs duty, Clearing & forwarding, Packing, Courier, Loading & unloading, Other'],
        ['Order Type', 't', 0, 'Domestic'], ['Vendor Name', 't', 0, 'VRL Logistics'], ['Reference', 't', 0, 'POD/26-27/0001'], ['Amount (Rs)', 'n', 1, '18500']] }
  ];

  // ---------- reading ----------
  function norm(h) { return String(h == null ? '' : h).replace(/\s+/g, ' ').trim(); }
  function num(v) { if (typeof v === 'number') return isFinite(v) ? v : 0; if (v == null || v === '') return 0; var x = parseFloat(String(v).replace(/[,₹\s]/g, '')); return isFinite(x) ? x : 0; }
  function date(v) {
    if (v instanceof Date) { if (isNaN(v)) return null; var w = new Date(v.getTime() + 6 * 36e5); return new Date(w.getFullYear(), w.getMonth(), w.getDate()); }
    if (typeof v === 'number' && v > 20000 && v < 80000) { var u = new Date(Math.round((v - 25569) * 864e5)); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()); }
    if (typeof v === 'string') { var m = v.trim().match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/); if (m) { var y = +m[3]; if (y < 100) y += 2000; return new Date(y, +m[2] - 1, +m[1]); } var d = new Date(v); if (!isNaN(d)) return d; }
    return null;
  }
  function iso(d) { if (!d) return null; d = new Date(d); var p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }

  function identify(header) {
    var set = {}; header.forEach(function (h) { set[norm(h)] = 1; });
    for (var i = 0; i < T.length; i++) if (T[i].sig.every(function (s) { return set[s]; })) return T[i];
    return null;
  }

  // Returns {tpl, period, rows:[{col:value}], header, warnings}
  function readSheet(aoa, fileName) {
    var out = { file: fileName, tpl: null, period: '', rows: [], header: [], warnings: [] };
    for (var r = 0; r < Math.min(aoa.length, 12); r++) {
      var cells = (aoa[r] || []).filter(function (c) { return c !== null && c !== undefined && String(c).trim() !== ''; });
      if (!out.period && cells.length === 1 && /^\[/.test(String(cells[0]))) out.period = String(cells[0]).replace(/[\[\]]/g, '');
      if (cells.length >= 3) {
        var t = identify(aoa[r]);
        if (t) { out.tpl = t; out.headerRow = r; out.header = aoa[r].map(norm); break; }
      }
    }
    if (!out.tpl) { out.warnings.push('Not recognised: the header row does not match any FOCUS report or template.'); return out; }
    var seen = {}, names = out.header.map(function (h) { if (!h) return ''; seen[h] = (seen[h] || 0) + 1; return seen[h] > 1 ? h + '#' + seen[h] : h; });
    if (out.tpl.id === 'MONTH') names = names.map(function (h) { return h === 'Month' ? 'Month' : h; });
    for (var i = out.headerRow + 1; i < aoa.length; i++) {
      var row = aoa[i]; if (!row) continue;
      var vals = row.filter(function (c) { return c !== null && c !== undefined && String(c).trim() !== ''; });
      if (!vals.length) continue;
      if (row.some(function (c) { return /^grand total$/i.test(String(c).trim()); })) continue;
      var o = {}; names.forEach(function (n, k) { if (n) o[n] = row[k]; }); out.rows.push(o);
    }
    // required-column check
    var have = {}; names.forEach(function (n) { have[n] = 1; });
    out.tpl.cols.forEach(function (c) { if (c[2] && !have[c[0]]) out.warnings.push('Missing required column: ' + c[0]); });
    if (!out.rows.length) out.warnings.push('No data rows under the header.');
    return out;
  }

  function readWorkbook(buf, fileName) {
    var wb = XLSX.read(buf, { type: buf instanceof ArrayBuffer ? 'array' : 'buffer', cellDates: true });
    var res = [];
    wb.SheetNames.forEach(function (sn) {
      if (/^(how to fill|field guide|read me|instructions)/i.test(sn)) return;
      var aoa = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, raw: true, defval: null });
      var r = readSheet(aoa, fileName + (wb.SheetNames.length > 1 ? ' › ' + sn : ''));
      if (r.tpl || wb.SheetNames.length === 1) res.push(r);
    });
    return res;
  }

  // ---------- helpers ----------
  function sum(a, f) { var s = 0; for (var i = 0; i < a.length; i++) s += f ? f(a[i]) : a[i]; return s; }
  function groupBy(a, kf) { var m = new Map(); a.forEach(function (x) { var k = kf(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); }); return m; }
  function median(a) { if (!a.length) return 0; var s = a.slice().sort(function (x, y) { return x - y; }); var m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
  function txt(v) { return v == null ? '' : String(v).trim(); }
  function key(s) { return txt(s).toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function top(arr, n, f) { return arr.slice().sort(function (a, b) { return f(b) - f(a); }).slice(0, n); }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function mlabel(d) { return MON[d.getMonth()] + '-' + d.getFullYear(); }

  // ---------- snapshot ----------
  function build(sheets) {
    var D = {}, src = {};
    sheets.forEach(function (s) { if (!s.tpl) return; D[s.tpl.id] = (D[s.tpl.id] || []).concat(s.rows); src[s.tpl.id] = { file: s.file, period: s.period, rows: (src[s.tpl.id] ? src[s.tpl.id].rows : 0) + s.rows.length, warnings: s.warnings }; });
    var S = { v: 1, builtAt: new Date().toISOString(), sources: src, have: {} };
    Object.keys(D).forEach(function (k) { S.have[k] = true; });
    var notes = [];

    // ----- monthly trend -----
    if (D.MONTH) {
      var mrows = D.MONTH.filter(function (r) { return txt(r['Month']); });
      var months = []; mrows.forEach(function (r) { var m = txt(r['Month']); if (months.indexOf(m) < 0) months.push(m); });
      var get = function (m, t, c) { var r = mrows.filter(function (x) { return txt(x['Month']) === m && txt(x['Order Type']).toLowerCase() === t; }); return sum(r, function (x) { return num(x[c]); }); };
      var M = { labels: months, status: months.map(function (m) { var r = mrows.find(function (x) { return txt(x['Month']) === m; }); return txt(r['Month Status']); }) };
      ['domestic', 'import', 'capex', 'job work'].forEach(function (t) { M[t.replace(' ', '')] = months.map(function (m) { return get(m, t, 'PO Value before tax (Rs)'); }); });
      M.all = months.map(function (m, i) { var a = get(m, 'all types', 'PO Value before tax (Rs)'); return a || (M.domestic[i] + M.import[i] + M.capex[i] + M.jobwork[i]); });
      var anyT = function (m, c) { return get(m, 'all types', c) || ['domestic', 'import', 'capex', 'job work'].reduce(function (a, t) { return a + get(m, t, c); }, 0); };
      M.pos = months.map(function (m) { return anyT(m, 'No. of POs'); });
      M.rcv = months.map(function (m) { return anyT(m, 'Received (MRN) Value (Rs)'); });
      M.ly = months.map(function (m) { return mrows.filter(function (x) { return txt(x['Month']) === m && !/all types/i.test(txt(x['Order Type'])); }).reduce(function (a, x) { var v = num(x['PO Value before tax (Rs)']), c = x['Change vs Same Month Last Year %']; return a + (c == null || c === '' ? 0 : v / (1 + num(c) / 100)); }, 0); });
      S.month = M;
    }
    // ----- domestic vs import -----
    if (D.DOMIMP) {
      S.domimp = D.DOMIMP.map(function (r) { return { t: txt(r['Order Type']), cur: txt(r['Currency']), pos: num(r['POs']), ven: num(r['Vendors']), v: num(r['PO Value before tax (Rs)']), topV: txt(r['Top Vendor']), topSh: num(r['Top Vendor Share %']), both: num(r['Items Bought Both Domestic and Import']), bothV: num(r['Value of Those Items (Rs)']) }; }).filter(function (r) { return r.t; });
    }
    // ----- vendors -----
    if (D.VENDOR) {
      var V = D.VENDOR.filter(function (r) { var n = txt(r['Vendor Name']); return n && n !== 'GRIR' && num(r['Total PO Value before tax (Rs)']) > 0; }).map(function (r) {
        return { n: txt(r['Vendor Name']), code: txt(r['Vendor Code']), s: txt(r['SPOC']) || '(No SPOC)', dom: num(r['Domestic (Rs)']), imp: num(r['Import (Rs)']), cap: num(r['Capex (Rs)']), jw: num(r['Job Work (Rs)']), t: num(r['Total PO Value before tax (Rs)']),
          pos: num(r['POs']), ln: num(r['PO Lines']), it: num(r['Items']), fam: num(r['Families']), cd: num(r['Credit Days (master)']), first: iso(date(r['First PO Date'])), last: iso(date(r['Last PO Date'])), st: txt(r['Vendor Status']) };
      });
      V.sort(function (a, b) { return b.t - a.t; });
      S.vendors = V;
    }
    // ----- family -----
    if (D.FAMILY) {
      var F = D.FAMILY.map(function (r) { return { lv: txt(r['Level']), f1: txt(r['Family I1']), f2: txt(r['Family I2']), f3: txt(r['Family I3']), v: num(r['PO Value before tax (Rs)']), prev: num(r['Previous Period PO Value (Rs)']), ven: num(r['Vendors']), topV: txt(r['Top Vendor']), topSh: num(r['Top Vendor Share %']) }; });
      S.fam = { i1: F.filter(function (x) { return x.lv === 'I1'; }), i2: F.filter(function (x) { return x.lv === 'I2' && x.v > 0; }), i3: F.filter(function (x) { return x.lv === 'I3' && x.v > 0; }) };
    }
    // ----- project -----
    if (D.PROJECT) {
      var P = D.PROJECT.map(function (r) { return { k: txt(r['SubCenter I']), mo: txt(r['SubCenter II (MO)']), v: num(r['Total PO Value before tax (Rs)']), rcv: num(r['Received Value (Rs)']), pend: num(r['Pending Delivery Value (Rs)']), appr: num(r['Pending Approval (Rs)']), imp: num(r['Import (Rs)']) }; }).filter(function (r) { return r.k; });
      var pg = groupBy(P, function (r) { return r.k; }), PS = [];
      pg.forEach(function (a, k) { PS.push({ k: k, v: sum(a, function (x) { return x.v; }), rcv: sum(a, function (x) { return x.rcv; }), pend: sum(a, function (x) { return x.pend; }), appr: sum(a, function (x) { return x.appr; }) }); });
      PS.sort(function (a, b) { return b.v - a.v; });
      S.project = { rows: PS, total: sum(PS, function (x) { return x.v; }), rcv: sum(PS, function (x) { return x.rcv; }), pend: sum(PS, function (x) { return x.pend; }), appr: sum(PS, function (x) { return x.appr; }) };
    }
    // ----- department -----
    if (D.DEPT) {
      var dg = groupBy(D.DEPT.filter(function (r) { return txt(r['Department']); }), function (r) { return txt(r['Department']); }), DS = [];
      dg.forEach(function (a, k) { DS.push({ d: k, po: sum(a, function (x) { return num(x['PO Value (Rs)']); }), cons: sum(a, function (x) { return num(x['Total Consumed (Rs)']); }) }); });
      DS.sort(function (a, b) { return b.po - a.po; }); S.dept = DS;
    }
    // ----- stock / items -----
    var critical = null;
    if (D.STOCK) {
      var I = D.STOCK.filter(function (r) { return txt(r['Item Code']); }).map(function (r) {
        return { c: txt(r['Item Code']), n: txt(r['Item Name']), f1: txt(r['Family I1']), g: txt(r['Item Group']), u: txt(r['Unit']), rq: num(r['Received Qty']), rv: num(r['Received Value (Rs)']), bom: num(r['Consumed vs BOM Value (Rs)']), adh: num(r['Consumed Ad hoc Value (Rs)']),
          cons: num(r['Total Consumed Value (Rs)']), cl: num(r['Closing Stock Value (Rs)']), st: txt(r['Stock Status']) || 'No status', doc: num(r['Days of Cover']) };
      });
      var rec = I.filter(function (x) { return x.rv > 0; }).sort(function (a, b) { return b.rv - a.rv; });
      var RT = sum(rec, function (x) { return x.rv; }), n20 = Math.floor(rec.length / 5);
      var vs = rec.map(function (x) { return x.rv; }).sort(function (a, b) { return a - b; }), qs = rec.map(function (x) { return x.rq; }).sort(function (a, b) { return a - b; });
      var v80 = vs.length ? vs[Math.floor(vs.length * 0.8)] : 0, qmed = median(qs);
      var quad = [['High value · low qty', 'Negotiate price', function (x) { return x.rv >= v80 && x.rq < qmed; }], ['High value · high qty', 'Contract & schedule', function (x) { return x.rv >= v80 && x.rq >= qmed; }],
        ['Low value · low qty', 'Consolidate vendors', function (x) { return x.rv < v80 && x.rq < qmed; }], ['Low value · high qty', 'Kanban / auto-reorder', function (x) { return x.rv < v80 && x.rq >= qmed; }]].map(function (q) { var a = rec.filter(q[2]); return { k: q[0], act: q[1], n: a.length, v: sum(a, function (x) { return x.rv; }) }; });
      var stg = groupBy(I, function (x) { return x.st; }), ST = [];
      stg.forEach(function (a, k) { ST.push({ s: k, n: a.length, v: sum(a, function (x) { return x.cl; }) }); });
      var names = groupBy(I, function (x) { return key(x.n); }), dupN = 0, dupC = 0; names.forEach(function (a) { var cs = {}; a.forEach(function (x) { cs[x.c] = 1; }); var k = Object.keys(cs).length; if (k > 1) { dupN++; dupC += k; } });
      // critical = items making up 80% of consumption (A-class)
      var byCons = I.filter(function (x) { return x.cons > 0; }).sort(function (a, b) { return b.cons - a.cons; }), CT = sum(byCons, function (x) { return x.cons; }), acc = 0; critical = {};
      for (var i = 0; i < byCons.length && acc < CT * 0.8; i++) { critical[key(byCons[i].n)] = 1; acc += byCons[i].cons; }
      S.items = { codes: I.length, received: rec.length, top20n: n20, top20sh: RT ? 100 * sum(rec.slice(0, n20), function (x) { return x.rv; }) / RT : 0, quad: quad, quadT: RT,
        top: rec.slice(0, 12).map(function (x) { return { n: x.n, c: x.c, u: x.u, v: x.rv, q: x.rq }; }), zero: I.filter(function (x) { return !(x.rv > 0); }).length, dupNames: dupN, dupCodes: dupC, critical: Object.keys(critical).length };
      S.stock = { rcv: RT, bom: sum(I, function (x) { return x.bom; }), adh: sum(I, function (x) { return x.adh; }), close: sum(I, function (x) { return x.cl; }), status: ST.sort(function (a, b) { return b.v - a.v; }),
        idle: top(I.filter(function (x) { return /not used/i.test(x.st) && x.cl > 0; }), 10, function (x) { return x.cl; }).map(function (x) { return { n: x.n, c: x.c, v: x.cl }; }) };
    }
    // ----- price variation -----
    if (D.PRICE) {
      var all = D.PRICE.filter(function (r) { return txt(r['Item Code']) && num(r['Increase %']) > 0; });
      var PV = all.filter(function (r) { return txt(r['Unit']) !== 'OTH' && !/charges/i.test(txt(r['Family I1'])) && num(r['Increase %']) <= 300; }).map(function (r) {
        var low = num(r['Lowest Earlier Rate']), nr = num(r['New Rate']), q = num(r['Quantity :']);
        var il = r['Increase vs Lowest %'] != null && r['Increase vs Lowest %'] !== '' ? num(r['Increase vs Lowest %']) : (low > 0 ? 100 * (nr / low - 1) : 0);
        return { v: txt(r['Vendor']), s: txt(r['Vendor SPOC']) || '(No SPOC)', c: txt(r['Item Code']), n: txt(r['Item Name']), f2: txt(r['Family I2']) || txt(r['Family I1']), inc: num(r['Increase %']), x: num(r['Extra Cost (Rs)']), il: il,
          above: low > 0 && nr > low ? Math.min((nr - low) * q, 4 * num(r['Extra Cost (Rs)']) || (nr - low) * q) : 0, d: iso(date(r['PO Date'])), was: num(r['Compared With Rate']), now: nr };
      });
      var bands = [['0–3% · normal', 0, 3], ['3–5% · review', 3, 5], ['5–10% · attention', 5, 10], ['10–15% · high', 10, 15], ['Over 15% · critical', 15, 1e9]].map(function (b) { var a = PV.filter(function (x) { return x.inc > b[1] && x.inc <= b[2]; }); return { b: b[0], n: a.length, x: sum(a, function (x) { return x.x; }) }; });
      var agg = function (kf) { var g = groupBy(PV, kf), o = []; g.forEach(function (a, k) { o.push({ k: k, n: a.length, x: sum(a, function (x) { return x.x; }), med: median(a.map(function (x) { return x.inc; })), it: Object.keys(a.reduce(function (m, x) { m[x.c] = 1; return m; }, {})).length }); }); return o.sort(function (a, b) { return b.x - a.x; }); };
      S.price = { lines: PV.length, excluded: all.length - PV.length, extra: sum(PV, function (x) { return x.x; }), above: sum(PV, function (x) { return x.above; }), medInc: median(PV.map(function (x) { return x.inc; })), medLow: median(PV.map(function (x) { return x.il; })),
        bands: bands, fam: agg(function (x) { return x.f2; }).slice(0, 10), ven: agg(function (x) { return x.v; }).slice(0, 15), spoc: agg(function (x) { return x.s; }), freq: agg(function (x) { return x.v; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 8),
        items: top(PV, 12, function (x) { return x.x; }).map(function (x) { return { n: x.n, v: x.v, was: x.was, now: x.now, inc: x.inc, x: x.x }; }), crit: PV.filter(function (x) { return x.inc > 15; }).length };
    }
    // ----- purchase register -----
    if (D.REGISTER) {
      var B = D.REGISTER.map(function (r) { var vt = txt(r['Voucher']).split(':')[0].trim(); return { vt: vt, p: txt(r['Party']), i: txt(r['Item']), q: num(r['Quantity']), g: num(r['Gross#2'] != null ? r['Gross#2'] : r['Gross']), d: date(r['Date']) }; })
        .filter(function (x) { return (x.vt === 'PVD' || x.vt === 'PVI') && x.i && x.p && x.p !== 'GRIR'; });
      var ig = groupBy(B, function (x) { return x.i; }), IT = [];
      ig.forEach(function (a, k) { var ps = {}; a.forEach(function (x) { ps[x.p] = 1; }); var vouchers = a.length; IT.push({ i: k, nv: Object.keys(ps).length, v: sum(a, function (x) { return x.g; }), lines: vouchers, imp: a.some(function (x) { return x.vt === 'PVI'; }) }); });
      var single = IT.filter(function (x) { return x.nv === 1; });
      var isCrit = function (x) { return critical ? !!critical[key(x.i)] : false; };
      var cr = single.filter(isCrit), hi = single.filter(function (x) { return !isCrit(x) && x.v >= 5e5; }), md = IT.filter(function (x) { return x.nv === 2; }), lo = IT.filter(function (x) { return x.nv >= 3; });
      var soleV = {}; single.forEach(function (x) { var a = ig.get(x.i); soleV[a[0].p] = 1; });
      // alternate-vendor saving: like-for-like items bought from 2+ vendors
      var alt = [];
      ig.forEach(function (a, k) {
        if (/charge|freight|packing|service|labour|transport/i.test(k)) return;
        var pg2 = groupBy(a.filter(function (x) { return x.q > 0; }), function (x) { return x.p; }); if (pg2.size < 2) return;
        var rates = []; pg2.forEach(function (b, p) { var q = sum(b, function (x) { return x.q; }), v = sum(b, function (x) { return x.g; }); if (q > 0) rates.push({ p: p, q: q, r: v / q }); });
        if (rates.length < 2) return; rates.sort(function (x, y) { return x.r - y.r; }); var loR = rates[0], hiR = rates[rates.length - 1];
        if (!(loR.r > 0) || hiR.r / loR.r > 4) return;
        var sav = sum(rates, function (x) { return (x.r - loR.r) * x.q; }); if (sav > 0) alt.push({ i: k, n: rates.length, lo: loR.p, lr: loR.r, hi: hiR.p, hr: hiR.r, gap: 100 * (hiR.r / loR.r - 1), sav: sav });
      });
      alt.sort(function (a, b) { return b.sav - a.sav; });
      var tot = sum(IT, function (x) { return x.v; });
      S.reg = { lines: B.length, items: IT.length, value: tot, single: single.length, singleV: sum(single, function (x) { return x.v; }), crit: cr.length, critV: sum(cr, function (x) { return x.v; }), high: hi.length, highV: sum(hi, function (x) { return x.v; }),
        two: md.length, twoV: sum(md, function (x) { return x.v; }), three: lo.length, threeV: sum(lo, function (x) { return x.v; }), soleVendors: Object.keys(soleV).length, impItems: IT.filter(function (x) { return x.imp; }).length,
        repeat: IT.length ? 100 * IT.filter(function (x) { return x.lines > 1; }).length / IT.length : 0, altSave: sum(alt, function (x) { return x.sav; }), altItems: alt.length, alt: alt.slice(0, 12),
        critList: top(cr, 10, function (x) { return x.v; }).map(function (x) { return { i: x.i, v: x.v, p: ig.get(x.i)[0].p }; }) };
      // vendor × family heat (by item group from stock file when available)
      if (D.STOCK) {
        var grp = {}; D.STOCK.forEach(function (r) { var n = key(r['Item Name']); if (n && !grp[n]) grp[n] = txt(r['Item Group']).replace(/ Family$/, '') || txt(r['Family I1']); });
        var vtot = groupBy(B, function (x) { return x.p; }), vl = []; vtot.forEach(function (a, p) { vl.push({ p: p, v: sum(a, function (x) { return x.g; }) }); });
        var tv = top(vl, 7, function (x) { return x.v; }).map(function (x) { return x.p; });
        var gOf = function (x) { return grp[key(x.i)] || (x.vt === 'PVI' ? 'Import (unmapped)' : 'Trading / other'); };
        var gt = groupBy(B.filter(function (x) { return tv.indexOf(x.p) >= 0; }), gOf), gl = []; gt.forEach(function (a, g) { gl.push({ g: g, v: sum(a, function (x) { return x.g; }) }); });
        var tg = top(gl, 6, function (x) { return x.v; }).map(function (x) { return x.g; });
        S.heat = { rows: tv, cols: tg, m: tv.map(function (p) { return tg.map(function (g) { return sum(B.filter(function (x) { return x.p === p && gOf(x) === g; }), function (x) { return x.g; }); }); }) };
      }
    }

    // ----- data FOCUS does not export yet -----
    if (D.QC) {
      var Q = D.QC.map(function (r) { return { v: txt(r['Vendor Name']), s: txt(r['SPOC']), i: txt(r['Item Name']) || txt(r['Item Code']), rec: num(r['Received Qty']), rej: num(r['Rejected Qty']), rw: num(r['Rework Qty']), rv: num(r['Rejected Value (Rs)']), why: txt(r['Rejection Reason']), d: date(r['GRN Date']) }; });
      var rec2 = sum(Q, function (x) { return x.rec; }), rej2 = sum(Q, function (x) { return x.rej; });
      var qv = groupBy(Q, function (x) { return x.v; }), QV = []; qv.forEach(function (a, k) { var r0 = sum(a, function (x) { return x.rec; }), j = sum(a, function (x) { return x.rej; }); QV.push({ k: k, grn: a.length, rate: r0 ? 100 * j / r0 : 0, rv: sum(a, function (x) { return x.rv; }) }); });
      var qr = groupBy(Q.filter(function (x) { return x.rej > 0 && x.why; }), function (x) { return x.why; }), QR = []; qr.forEach(function (a, k) { QR.push({ k: k, n: a.length }); });
      var qm = groupBy(Q.filter(function (x) { return x.d; }), function (x) { return mlabel(x.d); }), QM = []; qm.forEach(function (a, k) { var r0 = sum(a, function (x) { return x.rec; }); QM.push({ k: k, rate: r0 ? 100 * sum(a, function (x) { return x.rej; }) / r0 : 0 }); });
      S.qc = { grn: Q.length, rate: rec2 ? 100 * rej2 / rec2 : 0, rework: rec2 ? 100 * sum(Q, function (x) { return x.rw; }) / rec2 : 0, rejV: sum(Q, function (x) { return x.rv; }), ven: QV.sort(function (a, b) { return b.rate - a.rate; }).slice(0, 10), why: QR.sort(function (a, b) { return b.n - a.n; }).slice(0, 6), month: QM };
    }
    if (D.MILESTONE) {
      var MS = D.MILESTONE.map(function (r) { return { po: txt(r['PO No']), v: txt(r['Vendor Name']), s: txt(r['SPOC']), ind: date(r['Indent Date']), pod: date(r['PO Date']), apd: date(r['Approval Date']), ack: date(r['Acknowledged Date']), com: date(r['Committed Delivery Date']), dis: date(r['Dispatch Date']), grn: date(r['GRN Date']), st: txt(r['Status']) }; });
      var dd = function (a, b) { return a && b ? (b - a) / 864e5 : null; };
      var done = MS.filter(function (x) { return x.grn && x.com; }), late = done.filter(function (x) { return x.grn > x.com; });
      var avg = function (f) { var a = MS.map(f).filter(function (x) { return x != null && x >= 0; }); return a.length ? sum(a) / a.length : null; };
      var lv = groupBy(done, function (x) { return x.v; }), LV = []; lv.forEach(function (a, k) { var l = a.filter(function (x) { return x.grn > x.com; }); LV.push({ k: k, n: a.length, late: l.length, days: l.length ? sum(l, function (x) { return dd(x.com, x.grn); }) / l.length : 0 }); });
      var ls = groupBy(done, function (x) { return x.s || '(No SPOC)'; }), LS = []; ls.forEach(function (a, k) { LS.push({ k: k, n: a.length, otd: 100 * a.filter(function (x) { return x.grn <= x.com; }).length / a.length }); });
      var asOf = MS.reduce(function (m, x) { [x.grn, x.pod, x.dis].forEach(function (d) { if (d && (!m || d > m)) m = d; }); return m; }, null);
      var open = MS.filter(function (x) { return !x.grn && !/cancel/i.test(x.st); });
      S.ms = { pos: MS.length, done: done.length, otd: done.length ? 100 * (done.length - late.length) / done.length : null, late: late.length,
        steps: [['Indent → PO', avg(function (x) { return dd(x.ind, x.pod); })], ['PO → approval', avg(function (x) { return dd(x.pod, x.apd); })], ['Approval → acknowledged', avg(function (x) { return dd(x.apd, x.ack); })], ['Acknowledged → dispatch', avg(function (x) { return dd(x.ack, x.dis); })], ['Dispatch → GRN', avg(function (x) { return dd(x.dis, x.grn); })]],
        lead: avg(function (x) { return dd(x.pod, x.grn); }), ven: LV.filter(function (x) { return x.late; }).sort(function (a, b) { return b.late - a.late; }).slice(0, 10), spoc: LS.sort(function (a, b) { return a.otd - b.otd; }),
        open: open.length, overdue: open.filter(function (x) { return x.com && asOf && x.com < asOf; }).length, age: [['0–30 d', 0, 30], ['31–60 d', 30, 60], ['61–90 d', 60, 90], ['Over 90 d', 90, 1e9]].map(function (b) { return { b: b[0], n: open.filter(function (x) { var a = dd(x.pod, asOf); return a != null && a > b[1] - (b[1] ? 0 : 1) && a <= b[2]; }).length }; }) };
    }
    if (D.PAYABLES) {
      var AP = D.PAYABLES.map(function (r) { return { v: txt(r['Vendor Name']), amt: num(r['Invoice Amount (Rs)']), paid: num(r['Paid Amount (Rs)']), due: date(r['Invoice Due Date']), inv: date(r['Invoice Date']), pd: date(r['Payment Date']), asOf: date(r['As Of Date']) }; });
      var asOf2 = AP.reduce(function (m, x) { return x.asOf && (!m || x.asOf > m) ? x.asOf : m; }, null) || new Date();
      var openAP = AP.filter(function (x) { return x.amt - x.paid > 0.5; });
      var ab = [['Not yet due', -1e9, 0], ['1–30 days over', 0, 30], ['31–60 days over', 30, 60], ['61–90 days over', 60, 90], ['Over 90 days', 90, 1e9]].map(function (b) { var a = openAP.filter(function (x) { var o = x.due ? (asOf2 - x.due) / 864e5 : 0; return o > b[1] && o <= b[2]; }); return { b: b[0], v: sum(a, function (x) { return x.amt - x.paid; }) }; });
      var paid = AP.filter(function (x) { return x.pd && x.inv; });
      var ov = groupBy(openAP, function (x) { return x.v; }), OV = []; ov.forEach(function (a, k) { OV.push({ k: k, v: sum(a, function (x) { return x.amt - x.paid; }) }); });
      S.ap = { asOf: iso(asOf2), out: sum(openAP, function (x) { return x.amt - x.paid; }), ageing: ab, actualDays: paid.length ? sum(paid, function (x) { return (x.pd - x.inv) / 864e5; }) / paid.length : null, ven: top(OV, 6, function (x) { return x.v; }) };
    }
    if (D.VMASTER) {
      var VM = D.VMASTER.map(function (r) { return { n: txt(r['Vendor Name']), c: txt(r['Country']) || 'Not set', st: txt(r['Approval Status']) || 'Not set', exp: date(r['Approval Valid Until']), cd: num(r['Credit Days Agreed']), eff: date(r['Credit Days Effective From']), crit: /^y/i.test(txt(r['Critical Vendor (Y/N)'])) }; });
      var byV = groupBy(VM, function (x) { return key(x.n); }), mv2 = { improved: 0, same: 0, declined: 0, newv: 0 }, latest = [];
      byV.forEach(function (a) { a.sort(function (x, y) { return (x.eff || 0) - (y.eff || 0); }); var l = a[a.length - 1]; latest.push(l); if (a.length < 2) { mv2.newv++; return; } var p = a[a.length - 2]; if (l.cd > p.cd) mv2.improved++; else if (l.cd < p.cd) mv2.declined++; else mv2.same++; });
      var now = new Date(), cg = groupBy(latest, function (x) { return x.c; }), CG = []; cg.forEach(function (a, k) { CG.push({ k: k, n: a.length }); });
      var sg = groupBy(latest, function (x) { return x.st; }), SG = []; sg.forEach(function (a, k) { SG.push({ k: k, n: a.length }); });
      S.vm = { vendors: latest.length, move: mv2, country: CG.sort(function (a, b) { return b.n - a.n; }), status: SG, expired: latest.filter(function (x) { return x.exp && x.exp < now; }).length, expiring: latest.filter(function (x) { return x.exp && x.exp >= now && (x.exp - now) / 864e5 <= 60; }).length };
    }
    if (D.INDENT) {
      var IN = D.INDENT.map(function (r) { return { rd: txt(r['Raising Department']), cd: txt(r['Consuming Department']), p: txt(r['Purpose']) || 'Not set', e: /^y/i.test(txt(r['Emergency (Y/N)'])), st: txt(r['Status']), po: txt(r['PO No']) }; });
      var pp = groupBy(IN, function (x) { return x.p; }), PP = []; pp.forEach(function (a, k) { PP.push({ k: k, n: a.length }); });
      var rc = groupBy(IN, function (x) { return x.rd + ' → ' + x.cd; }), RC = []; rc.forEach(function (a, k) { RC.push({ k: k, n: a.length }); });
      S.indent = { n: IN.length, emergency: IN.length ? 100 * IN.filter(function (x) { return x.e; }).length / IN.length : 0, purpose: PP.sort(function (a, b) { return b.n - a.n; }), flow: top(RC, 8, function (x) { return x.n; }), noPO: IN.filter(function (x) { return !x.po && !/cancel/i.test(x.st); }).length, pending: IN.filter(function (x) { return /pending/i.test(x.st); }).length };
    }
    if (D.IMASTER) {
      var IM = D.IMASTER.map(function (r) { return { c: txt(r['Item Code']), d: date(r['Item Created Date']), by: txt(r['Created By']) || txt(r['Requesting Department']) || 'Not set', crit: /^y/i.test(txt(r['Critical Item (Y/N)'])), lt: num(r['Standard Lead Time (days)']) }; });
      var nm2 = groupBy(IM.filter(function (x) { return x.d; }), function (x) { return mlabel(x.d); }), NM = []; nm2.forEach(function (a, k) { NM.push({ k: k, n: a.length }); });
      var bb = groupBy(IM, function (x) { return x.by; }), BB = []; bb.forEach(function (a, k) { BB.push({ k: k, n: a.length }); });
      S.im = { n: IM.length, crit: IM.filter(function (x) { return x.crit; }).length, lt: median(IM.map(function (x) { return x.lt; }).filter(function (x) { return x > 0; })), month: NM, by: top(BB, 6, function (x) { return x.n; }) };
    }
    if (D.EVAL) {
      var EV = D.EVAL.map(function (r) { var t = num(r['Quality Score (35)']) + num(r['Delivery Score (30)']) + num(r['Price Score (20)']) + num(r['Service Score (10)']) + num(r['Terms Score (5)']); return { v: txt(r['Vendor Name']), p: txt(r['Period']), t: t }; }).filter(function (x) { return x.v; });
      var band = function (t) { return t >= 80 ? 'Retain & grow' : t >= 65 ? 'Develop' : t >= 50 ? 'Monitor' : 'Corrective action'; };
      var bg = groupBy(EV, function (x) { return band(x.t); });
      S.eval = { n: EV.length, period: EV.length ? EV[0].p : '', bands: ['Retain & grow', 'Develop', 'Monitor', 'Corrective action'].map(function (k) { return { k: k, n: (bg.get(k) || []).length }; }), low: top(EV, 30, function (x) { return -x.t; }).slice(0, 8) };
    }
    // ----- extra aggregates for the live report pages -----
    if (D.MONTH) {
      var mr2 = D.MONTH.filter(function (r) { return txt(r['Month']) && /all types/i.test(txt(r['Order Type'])); });
      var mr3 = D.MONTH.filter(function (r) { return txt(r['Month']) && !/all types/i.test(txt(r['Order Type'])); });
      var lab2 = S.month.labels;
      var pick = function (c) { return lab2.map(function (m) { var r = mr2.filter(function (x) { return txt(x['Month']) === m; })[0]; return r ? num(r[c]) : sum(mr3.filter(function (x) { return txt(x['Month']) === m; }), function (x) { return num(x[c]); }); }); };
      S.xm = { lines: pick('PO Lines'), vendors: pick('Vendors'), items: pick('Items') };
    }
    if (D.FAMILY) {
      S.xf = D.FAMILY.map(function (r) { return { lv: txt(r['Level']), f1: txt(r['Family I1']), f2: txt(r['Family I2']), f3: txt(r['Family I3']), v: num(r['PO Value before tax (Rs)']), prev: num(r['Previous Period PO Value (Rs)']), pos: num(r['POs']), ln: num(r['PO Lines']), ven: num(r['Vendors']), it: num(r['Items']) }; }).filter(function (x) { return x.f1; });
    }
    if (D.DOMIMP) {
      S.xd = D.DOMIMP.map(function (r) { return { t: txt(r['Order Type']), cur: txt(r['Currency']), pos: num(r['POs']), ln: num(r['PO Lines']), ven: num(r['Vendors']), it: num(r['Items']), v: num(r['PO Value before tax (Rs)']), vc: num(r['Value in Currency']), rate: num(r['Average Exchange Rate (Rs per unit)']), avg: num(r['Average PO Value (Rs)']), both: num(r['Items Bought Both Domestic and Import']), bothV: num(r['Value of Those Items (Rs)']), topV: txt(r['Top Vendor']), topSh: num(r['Top Vendor Share %']) }; });
    }
    if (D.PROJECT) {
      S.xp = D.PROJECT.filter(function (r) { return txt(r['SubCenter I']); }).map(function (r) { return { k: txt(r['SubCenter I']), mo: txt(r['SubCenter II (MO)']), pos: num(r['POs']), v: num(r['Total PO Value before tax (Rs)']), rcv: num(r['Received Value (Rs)']), pend: num(r['Pending Delivery Value (Rs)']) }; });
    }
    if (D.DEPT) {
      S.xdp = D.DEPT.filter(function (r) { return txt(r['Department']); }).map(function (r) { return [txt(r['Department']), txt(r['Family I3']) || txt(r['Family I2']) || txt(r['Family I1']), num(r['PO Value (Rs)']), num(r['Received Value (Rs)']), num(r['Consumed vs BOM (Rs)']), num(r['Consumed Ad hoc (Rs)']), num(r['Total Consumed (Rs)'])]; });
    }
    if (D.STOCK) {
      var I2 = D.STOCK.filter(function (r) { return txt(r['Item Code']); });
      S.xs = {
        idle: top(I2.filter(function (r) { return /not used/i.test(txt(r['Stock Status'])) && num(r['Closing Stock Value (Rs)']) > 0; }), 10, function (r) { return num(r['Closing Stock Value (Rs)']); }).map(function (r) { return { n: txt(r['Item Name']), g: txt(r['Item Group']).replace(/ Family$/, ''), v: num(r['Closing Stock Value (Rs)']) }; }),
        top: top(I2, 12, function (r) { return num(r['Received Value (Rs)']); }).map(function (r) { return { n: txt(r['Item Name']), f1: txt(r['Family I1']).replace(/ Family$/, ''), v: num(r['Received Value (Rs)']), q: num(r['Received Qty']), u: txt(r['Unit']) }; })
      };
    }
    if (D.PRICE) {
      var allP = D.PRICE.filter(function (r) { return txt(r['Item Code']) && num(r['Increase %']) > 0; });
      var okP = allP.filter(function (r) { return txt(r['Unit']) !== 'OTH' && !/charges/i.test(txt(r['Family I1'])) && num(r['Increase %']) <= 300; });
      var same = okP.filter(function (r) { var c = key(r['Compared With Vendor']); return c && c === key(r['Vendor']); });
      var itemsP = {}, venP = {}; okP.forEach(function (r) { itemsP[txt(r['Item Code'])] = 1; venP[txt(r['Vendor'])] = 1; });
      var byIt = groupBy(okP, function (r) { return txt(r['Item Name']); }), BI = []; byIt.forEach(function (a, k) { BI.push({ n: k, x: sum(a, function (r) { return num(r['Extra Cost (Rs)']); }) }); });
      S.xpr = { allN: allP.length, allX: sum(allP, function (r) { return num(r['Extra Cost (Rs)']); }), sameN: same.length, sameX: sum(same, function (r) { return num(r['Extra Cost (Rs)']); }), items: Object.keys(itemsP).length, vendors: Object.keys(venP).length,
        critX: sum(okP.filter(function (r) { return num(r['Increase %']) > 15; }), function (r) { return num(r['Extra Cost (Rs)']); }),
        top: top(okP, 10, function (r) { return num(r['Extra Cost (Rs)']); }).map(function (r) { return { po: txt(r['PO No']), v: txt(r['Vendor']), n: txt(r['Item Name']), was: num(r['Compared With Rate']), now: num(r['New Rate']), inc: num(r['Increase %']), x: num(r['Extra Cost (Rs)']) }; }),
        byItem: top(BI, 5, function (x) { return x.x; }), byVen: (function () { var o = {}; okP.forEach(function (r) { var k = key(r['Vendor']); o[k] = o[k] || [0, 0]; o[k][0]++; o[k][1] += num(r['Extra Cost (Rs)']); }); return o; })() };
    }
    if (D.REGISTER) {
      var R = D.REGISTER.map(function (r) { return { vt: txt(r['Voucher']).split(':')[0].trim(), p: txt(r['Party']), i: txt(r['Item']), g: num(r['Gross#2'] != null ? r['Gross#2'] : r['Gross']), d: date(r['Date']) }; });
      var mm = {}; R.forEach(function (x) { if (!x.d) return; var k = mlabel(x.d); mm[k] = mm[k] || { r: 0, b: 0 }; if (x.vt === 'MRND' || x.vt === 'MRNI') mm[k].r += x.g; if (x.vt === 'PVD' || x.vt === 'PVI') mm[k].b += x.g; });
      var mrni = sum(R.filter(function (x) { return x.vt === 'MRNI'; }), function (x) { return x.g; });
      var cust = sum(R.filter(function (x) { return /custom clearance|exw/i.test(x.i); }), function (x) { return x.g; });
      var PB = R.filter(function (x) { return (x.vt === 'PVD' || x.vt === 'PVI') && x.i && x.p && x.p !== 'GRIR' && !/charge|freight|packing|custom|exw|transport/i.test(x.i); });
      var dI = {}, iI = {}; PB.forEach(function (x) { if (x.vt === 'PVD') dI[x.i] = (dI[x.i] || 0) + x.g; else iI[x.i] = (iI[x.i] || 0) + x.g; });
      var bothI = Object.keys(iI).filter(function (k) { return dI[k] != null; });
      var grp2 = {}; if (D.STOCK) D.STOCK.forEach(function (r) { var n = key(r['Item Name']); if (n && !grp2[n]) grp2[n] = txt(r['Item Group']).replace(/ Family$/, '') || txt(r['Family I1']).replace(/ Family$/, ''); });
      var gOf2 = function (x) { return grp2[key(x.i)] || (x.vt === 'PVI' ? 'Import (unmapped)' : 'Trading / other'); };
      var impF = groupBy(PB.filter(function (x) { return x.vt === 'PVI'; }), gOf2), IF = []; impF.forEach(function (a, k) { IF.push({ k: k, v: sum(a, function (x) { return x.g; }) }); });
      var fg = groupBy(PB, gOf2), FD = [];
      fg.forEach(function (a, k) { var t = sum(a, function (x) { return x.g; }); if (t <= 0) return; var pv = groupBy(a, function (x) { return x.p; }), best = null; pv.forEach(function (b, p) { var v = sum(b, function (x) { return x.g; }); if (!best || v > best.v) best = { p: p, v: v }; }); FD.push({ k: k, t: t, p: best.p, sh: 100 * best.v / t }); });
      var vg = groupBy(PB, function (x) { return x.p; }), VF = [];
      vg.forEach(function (a, p) { var t = sum(a, function (x) { return x.g; }), gg = groupBy(a, gOf2), best = null; gg.forEach(function (b, k) { var v = sum(b, function (x) { return x.g; }); if (!best || v > best.v) best = { k: k, v: v }; }); var ft = FD.filter(function (f) { return f.k === best.k; })[0]; VF.push({ p: p, t: t, k: best.k, v: best.v, fsh: ft && ft.t ? 100 * best.v / ft.t : null }); });
      var nvI = groupBy(PB, function (x) { return x.i; }), dist = { '1': [0, 0], '2': [0, 0], '3': [0, 0], '4+': [0, 0] };
      nvI.forEach(function (a) { var ps = {}; a.forEach(function (x) { ps[x.p] = 1; }); var n = Object.keys(ps).length, k = n >= 4 ? '4+' : String(n); dist[k][0]++; dist[k][1] += sum(a, function (x) { return x.g; }); });
      S.xr = { months: Object.keys(mm).map(function (k) { return { k: k, r: mm[k].r, b: mm[k].b }; }), mrni: mrni, cust: cust, both: bothI.length, bothD: sum(bothI, function (k) { return dI[k]; }), bothI: sum(bothI, function (k) { return iI[k]; }),
        impFam: IF.sort(function (a, b) { return b.v - a.v; }).slice(0, 8), famDep: FD.filter(function (f) { return f.sh >= 60 && f.t >= 5e5; }).sort(function (a, b) { return b.sh - a.sh || b.t - a.t; }).slice(0, 10), venFam: VF.sort(function (a, b) { return b.t - a.t; }).slice(0, 8), dist: dist };
    }
    return S;
  }


  // ---------- raw store: the uploaded rows, kept so every page can be re-cut by filters ----------
  function dstr(d) { var p = function (n) { return (n < 10 ? '0' : '') + n; }; return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear(); }
  function pack(sheets, old) {
    var out = {}, seen = {};
    Object.keys(old || {}).forEach(function (k) { out[k] = old[k]; });
    sheets.forEach(function (s) {
      if (!s.tpl || !s.rows.length) return;
      var id = s.tpl.id, base = {}; s.tpl.cols.forEach(function (c) { base[c[0]] = 1; });
      var h = []; s.rows.forEach(function (o) { Object.keys(o).forEach(function (k) { if (h.indexOf(k) < 0 && base[k.replace(/#\d+$/, '')] && (!s.tpl.keep || s.tpl.keep.indexOf(k) >= 0)) h.push(k); }); });
      if (!seen[id] || !out[id]) { out[id] = { file: s.file, period: s.period, warnings: s.warnings || [], h: h, r: [] }; seen[id] = 1; }
      var o = out[id]; h.forEach(function (k) { if (o.h.indexOf(k) < 0) { o.h.push(k); o.r.forEach(function (r) { r.push(null); }); } });
      s.rows.forEach(function (row) { o.r.push(o.h.map(function (k) { var v = row[k]; if (v instanceof Date) return isNaN(v) ? null : dstr(date(v)); if (v === undefined || v === '') return null; return v; })); });
      if (o.file !== s.file && o.file.indexOf(s.file) < 0) o.file += ', ' + s.file;
    });
    return out;
  }
  function unpack(raw) {
    var byId = {}; T.forEach(function (t) { byId[t.id] = t; });
    return Object.keys(raw || {}).filter(function (k) { return byId[k]; }).map(function (k) {
      var x = raw[k]; return { tpl: byId[k], file: x.file, period: x.period, warnings: x.warnings || [], rows: x.r.map(function (r) { var o = {}; x.h.forEach(function (h, i) { o[h] = r[i]; }); return o; }) };
    });
  }

  // ---------- reference maps (from the full, unfiltered data) ----------
  function fam(s) { return txt(s).replace(/ Family$/i, ''); }
  function maps(sheets) {
    var D = {}; sheets.forEach(function (s) { if (s.tpl) D[s.tpl.id] = (D[s.tpl.id] || []).concat(s.rows); });
    var M = { spoc: {}, vname: {}, item: {}, code: {}, grp: {}, country: {} };
    (D.VENDOR || []).forEach(function (r) { var k = key(r['Vendor Name']); if (!k) return; M.vname[k] = txt(r['Vendor Name']); if (txt(r['SPOC'])) M.spoc[k] = txt(r['SPOC']); });
    (D.PRICE || []).forEach(function (r) { var k = key(r['Vendor']); if (k && !M.spoc[k] && txt(r['Vendor SPOC'])) M.spoc[k] = txt(r['Vendor SPOC']); var g = txt(r['Immediate Group']); if (g) M.grp[key(g)] = [fam(r['Family I1']), fam(r['Family I2'])]; });
    var put = function (name, code, f1, f2, g, i4) {
      var k = key(name); if (!k && !code) return; var o = (k && M.item[k]) || (code && M.code[code]) || {};
      if (f1 && !o.f1) o.f1 = fam(f1); if (f2 && !o.f2) o.f2 = fam(f2); if (g && !o.g) o.g = fam(g); if (code && !o.c) o.c = code; if (name && !o.n) o.n = txt(name); if (i4 && !o.i4) o.i4 = txt(i4);
      if (k) M.item[k] = o; if (code) M.code[code] = o;
    };
    (D.STOCK || []).forEach(function (r) { put(r['Item Name'], txt(r['Item Code']), r['Family I1'], '', r['Item Group']); });
    (D.PRICE || []).forEach(function (r) { put(r['Item Name'], txt(r['Item Code']), r['Family I1'], r['Family I2'], r['Immediate Group']); });
    (D.PRICEHIST || []).forEach(function (r) { put(r['Item Name'], txt(r['Item Code']), r['Family I1']); });
    (D.IMASTER || []).forEach(function (r) { put(r['Item Name'], txt(r['Item Code']), '', '', '', r['Family I4']); });
    Object.keys(M.item).forEach(function (k) { var o = M.item[k]; if (!o.f2 && o.g) { var gg = M.grp[key(o.g)] || M.grp[key(o.g + ' Family')]; if (gg) o.f2 = gg[1]; } });
    (D.VMASTER || []).forEach(function (r) { var k = key(r['Vendor Name']); if (k) M.country[k] = txt(r['Country']); });
    return M;
  }
  function itemOf(M, name, code) { return (code && M.code[txt(code)]) || M.item[key(name)] || null; }
  function regType(r) { var vt = txt(r['Voucher']).split(':')[0].trim(), nm = txt(r['Name']).toUpperCase(); if (nm === 'CAPEX' && /^(PV|MRN)/.test(vt)) return 'Capex'; if (vt === 'PVD' || vt === 'MRND') return 'Domestic'; if (vt === 'PVI' || vt === 'MRNI') return 'Import'; if (vt === 'JWIN') return 'Job work'; return ''; }

  // ---------- filters ----------
  // F: {from, to (Date), spoc, vendor, otype, f1, dept, proj}; returns {sheets, used:{tpl:[filters]}, skipped:{tpl:[filters]}}
  var MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  function monthOf(v) { var m = txt(v).match(/^([A-Za-z]{3})[a-z]*[\s\-]+(\d{4})/); if (!m || MONTHS[m[1].toLowerCase()] == null) return null; return new Date(+m[2], MONTHS[m[1].toLowerCase()], 1); }
  var OCOL = { 'Domestic': 'Domestic (Rs)', 'Import': 'Import (Rs)', 'Capex': 'Capex (Rs)', 'Job work': 'Job Work (Rs)' };
  var FSPEC = {
    MONTH: { month: 'Month', ot: 'Order Type' }, DOMIMP: { ot: 'Order Type' },
    VENDOR: { spoc: 'SPOC', ven: 'Vendor Name', otcol: 'Total PO Value before tax (Rs)' },
    FAMILY: { f1: 'Family I1' }, PROJECT: { proj: 'SubCenter I', otcol: 'Total PO Value before tax (Rs)' }, DEPT: { dept: 'Department', f1: 'Family I1' },
    STOCK: { f1: 'Family I1' },
    PRICE: { date: 'PO Date', spoc: 'Vendor SPOC', ven: 'Vendor', ot: 'Order Type', f1: 'Family I1' },
    REGISTER: { date: 'Date', ven: 'Party', ot: regType, item: 'Item' },
    VMASTER: { ven: 'Vendor Name', dept: 'Requested By Department' },
    QC: { date: 'GRN Date', spoc: 'SPOC', ven: 'Vendor Name', item: 'Item Name', code: 'Item Code' },
    MILESTONE: { date: 'PO Date', spoc: 'SPOC', ven: 'Vendor Name', ot: 'Order Type', code: 'Item Code' },
    INDENT: { date: 'Indent Date', dept: 'Consuming Department', proj: 'Project / MO', code: 'Item Code', item: 'Item Name' },
    PAYABLES: { date: 'Invoice Date', ven: 'Vendor Name' },
    IMASTER: { date: 'Item Created Date', dept: 'Requesting Department', code: 'Item Code', item: 'Item Name' },
    EVAL: { spoc: 'SPOC', ven: 'Vendor Name' },
    PRICEHIST: { date: 'PO Date', spoc: 'SPOC', ven: 'Vendor', ot: 'Order Type', f1: 'Family I1', code: 'Item Code', item: 'Item Name' },
    QUOTE: { date: 'RFQ Date', spoc: 'SPOC', ven: 'Vendor Name', code: 'Item Code', item: 'Item Name' },
    BUDGET: { month: 'Month', dept: 'Department', f1: 'Family I1', proj: 'Project' },
    ISSUES: { date: 'Issue Date', dept: 'Department', proj: 'Project', f1: 'Family I1', code: 'Item Code', item: 'Item Name' },
    STOCKAGE: { f1: 'Family I1', code: 'Item Code', item: 'Item Name' },
    EXPENSE: { month: 'Month', ven: 'Vendor Name', ot: 'Order Type' }
  };
  var FNAMES = { period: 'period', spoc: 'SPOC', ven: 'vendor', ot: 'order type', f1: 'family', dept: 'department', proj: 'project' };
  function active(F) { var a = []; if (F.from || F.to) a.push('period'); ['spoc', 'ven', 'ot', 'f1', 'dept', 'proj'].forEach(function (k) { if (F[k]) a.push(k); }); return a; }
  function filter(sheets, F, M) {
    M = M || maps(sheets); var act = active(F), used = {}, skipped = {};
    if (!act.length) return { sheets: sheets, used: used, skipped: skipped, active: act };
    var from = F.from ? +F.from : -Infinity, to = F.to ? +F.to + 864e5 - 1 : Infinity;
    var out = sheets.map(function (s) {
      if (!s.tpl) return s; var sp = FSPEC[s.tpl.id] || {}, id = s.tpl.id, u = used[id] = [], sk = skipped[id] = [];
      var tests = [];
      act.forEach(function (f) {
        if (f === 'period') {
          if (sp.date) tests.push(function (r) { var d = date(r[sp.date]); return d && +d >= from && +d <= to; });
          else if (sp.month) tests.push(function (r) { var m = monthOf(r[sp.month]); if (!m) return false; var e = new Date(m.getFullYear(), m.getMonth() + 1, 0, 23, 59); return +m <= to && +e >= from; });
          else { sk.push(f); return; }
        } else if (f === 'spoc') {
          if (!sp.spoc && !sp.ven) { sk.push(f); return; }
          var want = key(F.spoc); tests.push(function (r) { var s0 = sp.spoc ? txt(r[sp.spoc]) : ''; if (!s0 && sp.ven) s0 = M.spoc[key(r[sp.ven])] || ''; return key(s0) === want; });
        } else if (f === 'ven') {
          if (!sp.ven) { sk.push(f); return; }
          var wv = key(F.ven); tests.push(function (r) { return key(r[sp.ven]) === wv; });
        } else if (f === 'ot') {
          if (sp.otcol) { tests.push(function (r) { return num(r[OCOL[F.ot]]) > 0; }); }
          else if (typeof sp.ot === 'function') tests.push(function (r) { return sp.ot(r) === F.ot; });
          else if (sp.ot) tests.push(function (r) { return key(r[sp.ot]) === key(F.ot); });
          else { sk.push(f); return; }
        } else if (f === 'f1') {
          var wf = key(fam(F.f1));
          if (sp.f1) tests.push(function (r) { var v = txt(r[sp.f1]); if (!v && (sp.item || sp.code)) { var it = itemOf(M, r[sp.item], r[sp.code]); v = it && it.f1; } return key(fam(v)) === wf; });
          else if (sp.item || sp.code) tests.push(function (r) { var it = itemOf(M, r[sp.item], r[sp.code]); return !!it && key(it.f1) === wf; });
          else { sk.push(f); return; }
        } else if (f === 'dept') {
          if (!sp.dept) { sk.push(f); return; } var wd = key(F.dept); tests.push(function (r) { return key(r[sp.dept]) === wd; });
        } else if (f === 'proj') {
          if (!sp.proj) { sk.push(f); return; } var wp = key(F.proj); tests.push(function (r) { return key(r[sp.proj]) === wp; });
        }
        u.push(f);
      });
      var rows = s.rows.filter(function (r) { for (var i = 0; i < tests.length; i++) if (!tests[i](r)) return false; return true; });
      if (F.ot && sp.otcol) { var oc = OCOL[F.ot]; rows = rows.map(function (r) { var o = {}; Object.keys(r).forEach(function (k) { o[k] = r[k]; }); Object.keys(OCOL).forEach(function (t) { if (OCOL[t] !== oc) o[OCOL[t]] = null; }); o[sp.otcol] = num(r[oc]); return o; }); }
      if (F.ot && (id === 'MONTH' || id === 'DOMIMP')) rows = rows.filter(function (r) { return !/^(all types|total)$/i.test(txt(r['Order Type'])); });
      return { tpl: s.tpl, file: s.file, period: s.period, warnings: s.warnings, rows: rows };
    });
    return { sheets: out, used: used, skipped: skipped, active: act };
  }
  // values offered in the filter bar
  function options(sheets) {
    var D = {}; sheets.forEach(function (s) { if (s.tpl) D[s.tpl.id] = (D[s.tpl.id] || []).concat(s.rows); });
    var uniq = function (a) { var o = {}, r = []; a.forEach(function (x) { x = txt(x); if (x && !o[key(x)]) { o[key(x)] = 1; r.push(x); } }); return r; };
    var V = (D.VENDOR || []).slice().sort(function (a, b) { return num(b['Total PO Value before tax (Rs)']) - num(a['Total PO Value before tax (Rs)']); });
    var dates = []; (D.REGISTER || []).concat(D.PRICE || []).forEach(function (r) { var d = date(r['Date'] != null ? r['Date'] : r['PO Date']); if (d) dates.push(+d); });
    (D.MONTH || []).forEach(function (r) { var m = monthOf(r['Month']); if (m) { dates.push(+m); dates.push(+new Date(m.getFullYear(), m.getMonth() + 1, 0)); } });
    ['QC', 'MILESTONE', 'INDENT', 'PRICEHIST', 'ISSUES'].forEach(function (k) { var c = FSPEC[k].date; (D[k] || []).forEach(function (r) { var d = date(r[c]); if (d) dates.push(+d); }); });
    var mn = dates.length ? Math.min.apply(null, dates) : null, mx = dates.length ? Math.max.apply(null, dates) : null;
    return {
      spoc: uniq(V.map(function (r) { return r['SPOC']; })).filter(function (x) { return !/^\(?no spoc/i.test(x); }).sort(),
      ven: uniq(V.map(function (r) { return r['Vendor Name']; })).filter(function (x) { return x !== 'GRIR'; }),
      f1: uniq((D.FAMILY || []).filter(function (r) { return txt(r['Level']) === 'I1'; }).map(function (r) { return fam(r['Family I1']); })),
      dept: uniq((D.DEPT || []).map(function (r) { return r['Department']; }).concat((D.INDENT || []).map(function (r) { return r['Consuming Department']; }))).sort(),
      proj: uniq((D.PROJECT || []).map(function (r) { return r['SubCenter I']; })),
      ot: ['Domestic', 'Import', 'Capex', 'Job work'],
      min: mn ? new Date(mn) : null, max: mx ? new Date(mx) : null
    };
  }

  var api = { TEMPLATES: T, pack: pack, unpack: unpack, maps: maps, itemOf: itemOf, regType: regType, filter: filter, options: options, FSPEC: FSPEC, FNAMES: FNAMES, monthOf: monthOf, key: key, txt: txt, iso: iso, fam: fam, mlabel: mlabel, median: median, groupBy: groupBy, readWorkbook: readWorkbook, readSheet: readSheet, build: build, num: num, date: date };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PMIS = api;
})(typeof window !== 'undefined' ? window : globalThis);
