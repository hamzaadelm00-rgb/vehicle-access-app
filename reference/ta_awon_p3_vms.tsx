import React, { useState, useMemo, useEffect } from 'react';
import {
  LayoutGrid,
  Car,
  ScanLine,
  Settings,
  Ban,
  Camera,
  RotateCw,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  Search,
  Upload,
  FileText,
  Download,
  Plus,
  Trash2,
  Building2,
  User,
  QrCode,
  ChevronLeft,
  ChevronRight,
  Lock,
  LogOut,
  Menu,
  X,
  AlertTriangle,
  ShieldCheck,
  CreditCard,
  Check
} from 'lucide-react';

// ============================================================================
// INITIAL SEED DATA (12 Realistic Applications + 2 Non Grata Entries)
// ============================================================================

const INITIAL_COMPANIES = [
  'Owner',
  'SEVEN',
  'EllisDon (PMC)',
  'Atkins',
  'SBG',
  'Subcontractor (other)'
];

const INITIAL_APPLICATIONS = [
  {
    appId: 92,
    submittedAt: '8/28/2026, 10:08:01 AM',
    status: 'Pending Security Clearance',
    workflowType: 'Vehicle Access Pass',
    formVariant: 'Full Registration',
    fullName: 'Ahmed Aly Abdelfattah Hassan',
    email: 'ahmed.hassan@subcon-ops.sa',
    mobile: '+966 55 412 8891',
    whatsapp: '+966 55 412 8891',
    govIdType: 'Iqama',
    govIdNumber: '2489102341',
    driversIdNumber: 'DL-8841209',
    jobTrade: 'Civil Site Engineer',
    employeeNumber: 'EMP-9201',
    employeeCardCode: 'EMP-1001',
    organization: 'Subcontractor (other)',
    subcontractor: 'Al-Binaa Civil Works',
    thirdPartySponsor: 'Yes',
    dateJoined: '2025-03-14',
    reportsTo: 'Eng. Tariq Al-Harbi',
    iqamaExpiry: '2027-06-15',
    passportExpiry: '2029-11-20',
    insuranceExpiry: '2027-01-30',
    gender: 'Male',
    nationality: 'Egyptian',
    dateOfBirth: '1989-04-12',
    passportNumber: 'A29481022',
    language: 'Arabic / English',
    safetyInductionDate: '2026-08-20',
    sponsorName: 'Al-Binaa Contracting LLC',
    submittedBy: 'Self Portal',
    plateLettersAr: 'ع م ر',
    plateLettersEn: 'AMR',
    plateNumbers: '7412',
    registrationInfo: 'Toyota Hilux 2024 - White (Istimara #IST-99201)',
    permitNumber: '',
    qrToken: 'VMS-QR-0092-AMR7412',
    documentsPdfName: 'Ahmed_Hassan_Consolidated_Docs.pdf',
    vehiclePhotoName: 'hilux_white_front.jpg'
  },
  {
    appId: 91,
    submittedAt: '8/28/2026, 10:08:01 AM',
    status: 'Pending Security Clearance',
    workflowType: 'Vehicle Access Pass',
    formVariant: 'Full Registration',
    fullName: 'Elsayed Ibrahim Elsayed Aly',
    email: 'elsayed.aly@subcon-ops.sa',
    mobile: '+966 50 773 1920',
    whatsapp: '+966 50 773 1920',
    govIdType: 'Iqama',
    govIdNumber: '2390118475',
    driversIdNumber: 'DL-7721904',
    jobTrade: 'MEP Supervisor',
    employeeNumber: 'EMP-9104',
    employeeCardCode: 'EMP-1002',
    organization: 'Subcontractor (other)',
    subcontractor: 'Delta Electro-Mechanical',
    thirdPartySponsor: 'Yes',
    dateJoined: '2024-11-01',
    reportsTo: 'Eng. Khalid Mansour',
    iqamaExpiry: '2027-02-10',
    passportExpiry: '2028-09-14',
    insuranceExpiry: '2026-12-31',
    gender: 'Male',
    nationality: 'Egyptian',
    dateOfBirth: '1986-08-22',
    passportNumber: 'A18472910',
    language: 'Arabic',
    safetyInductionDate: '2026-08-22',
    sponsorName: 'Delta Technical Services',
    submittedBy: 'Self Portal',
    plateLettersAr: 'د هـ و',
    plateLettersEn: 'DHW',
    plateNumbers: '5678',
    registrationInfo: 'Nissan Urvan 2023 - Silver (Istimara #IST-88120)',
    permitNumber: '',
    qrToken: 'VMS-QR-0091-DHW5678',
    documentsPdfName: 'Elsayed_Ibrahim_All_Docs.pdf',
    vehiclePhotoName: ''
  },
  {
    appId: 90,
    submittedAt: '8/28/2026, 10:08:01 AM',
    status: 'Pending Security Clearance',
    workflowType: 'Vehicle Access Pass',
    formVariant: 'Full Registration',
    fullName: 'Samail Haque',
    email: 's.haque@sbg-projects.sa',
    mobile: '+966 54 221 9043',
    whatsapp: '+966 54 221 9043',
    govIdType: 'Iqama',
    govIdNumber: '2519048372',
    driversIdNumber: 'DL-6540192',
    jobTrade: 'QA/QC Inspector',
    employeeNumber: 'SBG-4412',
    employeeCardCode: 'EMP-1003',
    organization: 'SBG',
    subcontractor: '',
    thirdPartySponsor: 'No',
    dateJoined: '2023-06-18',
    reportsTo: 'Eng. Faisal Al-Otaibi',
    iqamaExpiry: '2027-08-19',
    passportExpiry: '2030-03-05',
    insuranceExpiry: '2027-04-12',
    gender: 'Male',
    nationality: 'Indian',
    dateOfBirth: '1991-01-19',
    passportNumber: 'P9012847',
    language: 'English / Hindi',
    safetyInductionDate: '2026-08-15',
    sponsorName: 'Saudi Binladin Group',
    submittedBy: 'Self Portal',
    plateLettersAr: 'ح ط ي',
    plateLettersEn: 'HTY',
    plateNumbers: '2468',
    registrationInfo: 'Hyundai Accent 2025 - Grey (Istimara #IST-77311)',
    permitNumber: '',
    qrToken: 'VMS-QR-0090-HTY2468',
    documentsPdfName: 'Samail_Haque_Vehicle_Packet.pdf',
    vehiclePhotoName: 'accent_grey.jpg'
  },
  {
    appId: 89,
    submittedAt: '8/28/2026, 10:08:01 AM',
    status: 'Pending Security Clearance',
    workflowType: 'Vehicle Access Pass',
    formVariant: 'Full Registration',
    fullName: 'Hilal Abdelnaeim Yousef',
    email: 'hilal.yousef@ellisdon-pmc.com',
    mobile: '+966 56 802 3319',
    whatsapp: '+966 56 802 3319',
    govIdType: 'Iqama',
    govIdNumber: '2438910029',
    driversIdNumber: 'DL-5521093',
    jobTrade: 'Senior Planning Manager',
    employeeNumber: 'ED-204',
    employeeCardCode: 'EMP-1004',
    organization: 'EllisDon (PMC)',
    subcontractor: '',
    thirdPartySponsor: 'No',
    dateJoined: '2024-02-01',
    reportsTo: 'Director Mark Jenkins',
    iqamaExpiry: '2027-11-30',
    passportExpiry: '2029-05-12',
    insuranceExpiry: '2027-03-18',
    gender: 'Male',
    nationality: 'Jordanian',
    dateOfBirth: '1983-10-04',
    passportNumber: 'J8829103',
    language: 'Arabic / English',
    safetyInductionDate: '2026-08-10',
    sponsorName: 'EllisDon Middle East',
    submittedBy: 'Self Portal',
    plateLettersAr: 'ك ل م',
    plateLettersEn: 'KLM',
    plateNumbers: '3579',
    registrationInfo: 'Toyota Prado 2025 - Pearl White (Istimara #IST-66109)',
    permitNumber: '',
    qrToken: 'VMS-QR-0089-KLM3579',
    documentsPdfName: 'Hilal_Yousef_Docs.pdf',
    vehiclePhotoName: 'prado_white.jpg'
  },
  {
    appId: 88,
    submittedAt: '8/28/2026, 10:08:01 AM',
    status: 'Pending Security Clearance',
    workflowType: 'Vehicle Access Pass',
    formVariant: 'Full Registration',
    fullName: 'Amr Said Ahmed Elgendy',
    email: 'amr.elgendy@atkinsrealis.com',
    mobile: '+966 53 910 4412',
    whatsapp: '+966 53 910 4412',
    govIdType: 'Iqama',
    govIdNumber: '2477812034',
    driversIdNumber: 'DL-4910284',
    jobTrade: 'Resident Structural Engineer',
    employeeNumber: 'ATK-881',
    employeeCardCode: 'EMP-1005',
    organization: 'Atkins',
    subcontractor: '',
    thirdPartySponsor: 'No',
    dateJoined: '2024-07-10',
    reportsTo: 'Eng. Rami Al-Saeed',
    iqamaExpiry: '2027-04-22',
    passportExpiry: '2029-07-08',
    insuranceExpiry: '2027-02-28',
    gender: 'Male',
    nationality: 'Egyptian',
    dateOfBirth: '1987-12-15',
    passportNumber: 'A55391820',
    language: 'Arabic / English',
    safetyInductionDate: '2026-08-19',
    sponsorName: 'Atkins KSA',
    submittedBy: 'Self Portal',
    plateLettersAr: 'ن س ع',
    plateLettersEn: 'NSA',
    plateNumbers: '4821',
    registrationInfo: 'Ford Taurus 2024 - Dark Blue (Istimara #IST-54920)',
    permitNumber: '',
    qrToken: 'VMS-QR-0088-NSA4821',
    documentsPdfName: 'Amr_Elgendy_Consolidated.pdf',
    vehiclePhotoName: ''
  },
  {
    appId: 87,
    submittedAt: '8/28/2026, 10:08:01 AM',
    status: 'Pending Security Clearance',
    workflowType: 'Vehicle Access Pass',
    formVariant: 'Full Registration',
    fullName: 'MOUSTAFA ELSAYED MAHMOUD ELSAYED',
    email: 'moustafa.elsayed@subcon-ops.sa',
    mobile: '+966 59 331 7821',
    whatsapp: '+966 59 331 7821',
    govIdType: 'Iqama',
    govIdNumber: '2381920441',
    driversIdNumber: 'DL-3891042',
    jobTrade: 'HSE Officer',
    employeeNumber: 'SUB-332',
    employeeCardCode: 'EMP-1006',
    organization: 'Subcontractor (other)',
    subcontractor: 'Gulf Shield Safety Co.',
    thirdPartySponsor: 'Yes',
    dateJoined: '2025-01-12',
    reportsTo: 'Eng. Nasser Al-Qahtani',
    iqamaExpiry: '2027-05-01',
    passportExpiry: '2028-11-11',
    insuranceExpiry: '2027-01-15',
    gender: 'Male',
    nationality: 'Egyptian',
    dateOfBirth: '1990-06-03',
    passportNumber: 'A44192831',
    language: 'Arabic / English',
    safetyInductionDate: '2026-08-18',
    sponsorName: 'Gulf Shield Safety',
    submittedBy: 'Self Portal',
    plateLettersAr: 'ر ز ص',
    plateLettersEn: 'RZS',
    plateNumbers: '6190',
    registrationInfo: 'Mitsubishi L200 2023 - White (Istimara #IST-44901)',
    permitNumber: '',
    qrToken: 'VMS-QR-0087-RZS6190',
    documentsPdfName: 'Moustafa_Elsayed_PDF_Pack.pdf',
    vehiclePhotoName: ''
  },
  {
    appId: 86,
    submittedAt: '8/28/2026, 09:45:12 AM',
    status: 'Approved',
    workflowType: 'Vehicle Access Pass',
    formVariant: 'Full Registration',
    fullName: 'KAMRUL ISLAM',
    email: 'kamrul.islam@seven-ent.sa',
    mobile: '+966 50 419 6620',
    whatsapp: '+966 50 419 6620',
    govIdType: 'Iqama',
    govIdNumber: '2410984432',
    driversIdNumber: 'DL-9021844',
    jobTrade: 'Logistics Coordinator',
    employeeNumber: 'SVN-1120',
    employeeCardCode: 'EMP-1007',
    organization: 'SEVEN',
    subcontractor: '',
    thirdPartySponsor: 'No',
    dateJoined: '2023-09-01',
    reportsTo: 'Majed Al-Dosari',
    iqamaExpiry: '2028-01-15',
    passportExpiry: '2030-06-22',
    insuranceExpiry: '2027-08-01',
    gender: 'Male',
    nationality: 'Bangladeshi',
    dateOfBirth: '1988-03-27',
    passportNumber: 'B7729104',
    language: 'English / Bengali / Arabic',
    safetyInductionDate: '2026-07-02',
    sponsorName: 'Saudi Entertainment Ventures',
    submittedBy: 'Admin Portal',
    plateLettersAr: 'أ ب ج',
    plateLettersEn: 'ABC',
    plateNumbers: '1234',
    registrationInfo: 'Toyota Camry 2025 - White (Istimara #IST-10293)',
    permitNumber: 'VMS-2026-0086',
    qrToken: 'VMS-QR-0086-ABC1234',
    documentsPdfName: 'Kamrul_Islam_Verified_Docs.pdf',
    vehiclePhotoName: 'camry_2025.jpg'
  },
  {
    appId: 85,
    submittedAt: '8/28/2026, 09:30:44 AM',
    status: 'Pending Security Clearance',
    workflowType: 'Vehicle Access Pass',
    formVariant: 'Full Registration',
    fullName: 'Alribi Faris Ali',
    email: 'faris.alribi@owner-dev.sa',
    mobile: '+966 55 990 1124',
    whatsapp: '+966 55 990 1124',
    govIdType: 'National ID',
    govIdNumber: '1088492013',
    driversIdNumber: 'DL-1088492',
    jobTrade: 'Project Controls Lead',
    employeeNumber: 'OWN-048',
    employeeCardCode: 'EMP-1008',
    organization: 'Owner',
    subcontractor: '',
    thirdPartySponsor: 'No',
    dateJoined: '2022-04-15',
    reportsTo: 'VP Development',
    iqamaExpiry: '2031-01-01',
    passportExpiry: '2030-09-10',
    insuranceExpiry: '2027-07-19',
    gender: 'Male',
    nationality: 'Saudi',
    dateOfBirth: '1985-11-08',
    passportNumber: 'S4492011',
    language: 'Arabic / English',
    safetyInductionDate: '2026-08-05',
    sponsorName: 'Owner Entity',
    submittedBy: 'Self Portal',
    plateLettersAr: 'س ص ط',
    plateLettersEn: 'SST',
    plateNumbers: '3301',
    registrationInfo: 'GMC Yukon 2025 - Black (Istimara #IST-33019)',
    permitNumber: '',
    qrToken: 'VMS-QR-0085-SST3301',
    documentsPdfName: 'Faris_Alribi_Docs.pdf',
    vehiclePhotoName: 'yukon_black.jpg'
  },
  {
    appId: 84,
    submittedAt: '8/27/2026, 04:12:19 PM',
    status: 'Approved',
    workflowType: 'Vehicle Access Pass',
    formVariant: 'Full Registration',
    fullName: 'Muhammad Atique Khan',
    email: 'atique.khan@sbg-projects.sa',
    mobile: '+966 54 612 8830',
    whatsapp: '+966 54 612 8830',
    govIdType: 'Iqama',
    govIdNumber: '2451908823',
    driversIdNumber: 'DL-6619203',
    jobTrade: 'Electrical Site Manager',
    employeeNumber: 'SBG-2290',
    employeeCardCode: 'EMP-1009',
    organization: 'SBG',
    subcontractor: '',
    thirdPartySponsor: 'No',
    dateJoined: '2023-01-20',
    reportsTo: 'Eng. Faisal Al-Otaibi',
    iqamaExpiry: '2027-09-30',
    passportExpiry: '2029-12-01',
    insuranceExpiry: '2027-05-20',
    gender: 'Male',
    nationality: 'Pakistani',
    dateOfBirth: '1984-07-17',
    passportNumber: 'PK8841290',
    language: 'English / Urdu / Arabic',
    safetyInductionDate: '2026-06-14',
    sponsorName: 'Saudi Binladin Group',
    submittedBy: 'Self Portal',
    plateLettersAr: 'م ن هـ',
    plateLettersEn: 'MNH',
    plateNumbers: '8205',
    registrationInfo: 'Isuzu D-Max 2024 - White (Istimara #IST-82051)',
    permitNumber: 'VMS-2026-0084',
    qrToken: 'VMS-QR-0084-MNH8205',
    documentsPdfName: 'Atique_Khan_Vehicle_Docs.pdf',
    vehiclePhotoName: ''
  },
  {
    appId: 83,
    submittedAt: '8/27/2026, 02:40:05 PM',
    status: 'Approved',
    workflowType: 'Vehicle Access Pass',
    formVariant: 'Full Registration',
    fullName: 'Hani Said Khalaf Khalaf',
    email: 'hani.khalaf@ellisdon-pmc.com',
    mobile: '+966 55 190 4478',
    whatsapp: '+966 55 190 4478',
    govIdType: 'Iqama',
    govIdNumber: '2400192837',
    driversIdNumber: 'DL-4019283',
    jobTrade: 'Commercial Manager',
    employeeNumber: 'ED-119',
    employeeCardCode: 'EMP-1010',
    organization: 'EllisDon (PMC)',
    subcontractor: '',
    thirdPartySponsor: 'No',
    dateJoined: '2023-11-05',
    reportsTo: 'Director Mark Jenkins',
    iqamaExpiry: '2027-10-15',
    passportExpiry: '2029-03-21',
    insuranceExpiry: '2027-06-11',
    gender: 'Male',
    nationality: 'Egyptian',
    dateOfBirth: '1982-09-09',
    passportNumber: 'A33910284',
    language: 'Arabic / English',
    safetyInductionDate: '2026-05-19',
    sponsorName: 'EllisDon Middle East',
    submittedBy: 'Self Portal',
    plateLettersAr: 'ق ل ب',
    plateLettersEn: 'QLB',
    plateNumbers: '4510',
    registrationInfo: 'Chevrolet Tahoe 2024 - Silver (Istimara #IST-45102)',
    permitNumber: 'VMS-2026-0083',
    qrToken: 'VMS-QR-0083-QLB4510',
    documentsPdfName: 'Hani_Khalaf_Docs.pdf',
    vehiclePhotoName: 'tahoe_silver.jpg'
  },
  {
    appId: 82,
    submittedAt: '8/26/2026, 11:15:30 AM',
    status: 'Rejected',
    workflowType: 'Vehicle Access Pass',
    formVariant: 'Full Registration',
    fullName: 'Tariq Mahmood Siddiqui',
    email: 'tariq.s@subcon-ops.sa',
    mobile: '+966 58 201 3349',
    whatsapp: '+966 58 201 3349',
    govIdType: 'Iqama',
    govIdNumber: '2466729102',
    driversIdNumber: 'DL-2910442',
    jobTrade: 'Delivery Driver',
    employeeNumber: 'SUB-881',
    employeeCardCode: 'EMP-1011',
    organization: 'Subcontractor (other)',
    subcontractor: 'Rapid Materials Haulage',
    thirdPartySponsor: 'Yes',
    dateJoined: '2025-07-01',
    reportsTo: 'Saeed Al-Ghamdi',
    iqamaExpiry: '2026-09-01',
    passportExpiry: '2028-04-12',
    insuranceExpiry: '2026-08-25',
    gender: 'Male',
    nationality: 'Pakistani',
    dateOfBirth: '1993-02-14',
    passportNumber: 'PK5512901',
    language: 'Urdu / English',
    safetyInductionDate: '2026-08-01',
    sponsorName: 'Rapid Haulage Est.',
    submittedBy: 'Self Portal',
    plateLettersAr: 'و ن ت',
    plateLettersEn: 'WNT',
    plateNumbers: '7712',
    registrationInfo: 'Toyota Dyna 2021 - White (Expired Insurance)',
    permitNumber: '',
    qrToken: 'VMS-QR-0082-WNT7712',
    documentsPdfName: 'Tariq_Siddiqui_Incomplete.pdf',
    vehiclePhotoName: ''
  },
  {
    appId: 81,
    submittedAt: '8/25/2026, 08:50:10 AM',
    status: 'Non Grata',
    workflowType: 'Vehicle Access Pass',
    formVariant: 'Full Registration',
    fullName: 'Yasser Kamal El-Din',
    email: 'yasser.k@external-fleet.sa',
    mobile: '+966 50 999 4120',
    whatsapp: '+966 50 999 4120',
    govIdType: 'Iqama',
    govIdNumber: '2499887766',
    driversIdNumber: 'DL-9988771',
    jobTrade: 'Heavy Equipment Operator',
    employeeNumber: 'EXT-901',
    employeeCardCode: 'EMP-1012',
    organization: 'Subcontractor (other)',
    subcontractor: 'Desert Fleet Logistics',
    thirdPartySponsor: 'Yes',
    dateJoined: '2024-05-10',
    reportsTo: 'Site Logistics Office',
    iqamaExpiry: '2027-03-10',
    passportExpiry: '2029-01-19',
    insuranceExpiry: '2027-02-01',
    gender: 'Male',
    nationality: 'Egyptian',
    dateOfBirth: '1986-05-29',
    passportNumber: 'A99881122',
    language: 'Arabic',
    safetyInductionDate: '2025-11-12',
    sponsorName: 'Desert Fleet Est.',
    submittedBy: 'Self Portal',
    plateLettersAr: 'خ ز ظ',
    plateLettersEn: 'KZZ',
    plateNumbers: '9999',
    registrationInfo: 'Nissan Navara 2022 - White (Istimara #IST-99990)',
    permitNumber: 'REVOKED',
    qrToken: 'VMS-QR-0081-KZZ9999',
    documentsPdfName: 'Yasser_Kamal_Docs.pdf',
    vehiclePhotoName: ''
  }
];

const INITIAL_NON_GRATA = [
  {
    id: 'NG-101',
    plateLettersAr: 'خ ز ظ',
    plateLettersEn: 'KZZ',
    plateNumbers: '9999',
    govIdNumber: '2499887766',
    fullName: 'Yasser Kamal El-Din',
    organization: 'Subcontractor (other)',
    reason: 'Repeated gate speed-limit violations and unauthorized restricted-zone entry on Gate 2.',
    dateFlagged: '2026-08-25'
  },
  {
    id: 'NG-102',
    plateLettersAr: 'ت ث ج',
    plateLettersEn: 'XTR',
    plateNumbers: '8844',
    govIdNumber: '2491038472',
    fullName: 'Rami Fawzi Al-Mansoor',
    organization: 'Subcontractor (other)',
    reason: 'Attempted entry with forged vehicle permit sticker and expired safety induction.',
    dateFlagged: '2026-08-21'
  }
];

// ============================================================================
// DETERMINISTIC SVG QR CODE COMPONENT (Zero External Dependencies)
// ============================================================================

function QrCodeSvg({ value, size = 136 }) {
  const gridSize = 21;

  // Deterministic bit matrix from string seed
  const matrix = useMemo(() => {
    const str = String(value || 'VMS-DEFAULT');
    let hash = 2166136261;
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const cells = Array.from({ length: gridSize }, () => Array(gridSize).fill(false));

    const drawFinder = (r0, c0) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          cells[r0 + r][c0 + c] = isBorder || isCenter;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, gridSize - 7);
    drawFinder(gridSize - 7, 0);

    // Timing patterns
    for (let i = 8; i < gridSize - 8; i++) {
      cells[6][i] = i % 2 === 0;
      cells[i][6] = i % 2 === 0;
    }

    // Fill data area deterministically
    let state = hash >>> 0;
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        const inTopLeft = r < 8 && c < 8;
        const inTopRight = r < 8 && c >= gridSize - 8;
        const inBottomLeft = r >= gridSize - 8 && c < 8;
        const isTiming = r === 6 || c === 6;
        if (inTopLeft || inTopRight || inBottomLeft || isTiming) continue;
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        cells[r][c] = (state & 3) === 0 || (state & 7) === 1;
      }
    }

    return cells;
  }, [value]);

  const cellSize = size / gridSize;

  return (
    <div className="inline-flex flex-col items-center p-3 bg-white border border-slate-200 rounded-xl shadow-sm">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="block"
        role="img"
        aria-label={`QR Code for ${value}`}
      >
        <rect width={size} height={size} fill="#FFFFFF" />
        {matrix.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <rect
                key={`${r}-${c}`}
                x={c * cellSize}
                y={r * cellSize}
                width={cellSize + 0.15}
                height={cellSize + 0.15}
                fill="#0F294A"
              />
            ) : null
          )
        )}
      </svg>
      <span className="mt-2 font-mono text-[10px] tracking-wider text-slate-500 uppercase">
        {value}
      </span>
    </div>
  );
}

// ============================================================================
// HELPER UTILITIES
// ============================================================================

function getStatusPillClasses(status) {
  switch (status) {
    case 'Pending Security Clearance':
      return 'bg-purple-50 text-purple-700 border border-purple-200/70';
    case 'Approved':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200/70';
    case 'Rejected':
      return 'bg-red-50 text-red-700 border border-red-200/70';
    case 'Non Grata':
      return 'bg-rose-950 text-rose-100 border border-rose-900';
    default:
      return 'bg-slate-100 text-slate-700';
  }
}

function formatCurrentTimestamp() {
  const now = new Date();
  const datePart = `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`;
  const timePart = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
  return `${datePart}, ${timePart}`;
}

function isDateExpired(dateStr) {
  if (!dateStr) return false;
  const target = new Date(dateStr);
  if (Number.isNaN(target.getTime())) return false;
  return target < new Date();
}

// ============================================================================
// MAIN APPLICATION
// ============================================================================

export default function App() {
  // Navigation & RBAC state
  const [activeTab, setActiveTab] = useState('dashboard');
  const [userRole, setUserRole] = useState('Administrator'); // 'Administrator' | 'Gate Security' | 'Employee'
  const [isSignedOut, setIsSignedOut] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Shared live domain state
  const [applications, setApplications] = useState(INITIAL_APPLICATIONS);
  const [companies, setCompanies] = useState(INITIAL_COMPANIES);
  const [nonGrataList, setNonGrataList] = useState(INITIAL_NON_GRATA);

  // Modals & Toast notifications
  const [selectedApp, setSelectedApp] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, tone = 'success') => {
    setToast({ message, tone, id: Date.now() });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Role-based access rules
  const canAccessTab = (tabId) => {
    if (userRole === 'Administrator') return true;
    if (userRole === 'Gate Security') {
      return ['dashboard', 'gate', 'nongrata'].includes(tabId);
    }
    // Employee
    return ['dashboard', 'register'].includes(tabId);
  };

  // Switch role smoothly and guide to valid tab if current becomes restricted
  const handleRoleChange = (newRole) => {
    setUserRole(newRole);
    showToast(`Switched active role to ${newRole}`, 'info');
  };

  // Approve application
  const handleApprove = (appId, customPermit) => {
    if (userRole !== 'Administrator') {
      showToast('Administrator privileges required to approve applications.', 'error');
      return;
    }
    setApplications((prev) =>
      prev.map((app) => {
        if (app.appId !== appId) return app;
        const permit =
          (customPermit && customPermit.trim()) ||
          app.permitNumber ||
          `VMS-2026-${String(appId).padStart(4, '0')}`;
        return {
          ...app,
          status: 'Approved',
          permitNumber: permit
        };
      })
    );
    if (selectedApp && selectedApp.appId === appId) {
      setSelectedApp((prev) =>
        prev
          ? {
              ...prev,
              status: 'Approved',
              permitNumber:
                (customPermit && customPermit.trim()) ||
                prev.permitNumber ||
                `VMS-2026-${String(appId).padStart(4, '0')}`
            }
          : null
      );
    }
    showToast(`Application #${appId} approved and synced with Gate Security.`, 'success');
  };

  // Reject application
  const handleReject = (appId) => {
    if (userRole !== 'Administrator') {
      showToast('Administrator privileges required to reject applications.', 'error');
      return;
    }
    setApplications((prev) =>
      prev.map((app) => (app.appId === appId ? { ...app, status: 'Rejected' } : app))
    );
    if (selectedApp && selectedApp.appId === appId) {
      setSelectedApp((prev) => (prev ? { ...prev, status: 'Rejected' } : null));
    }
    showToast(`Application #${appId} marked as Rejected.`, 'warning');
  };

  // Save permit number directly from modal
  const handleUpdatePermit = (appId, permitNumber) => {
    setApplications((prev) =>
      prev.map((app) => (app.appId === appId ? { ...app, permitNumber } : app))
    );
    setSelectedApp((prev) => (prev && prev.appId === appId ? { ...prev, permitNumber } : prev));
    showToast(`Permit number updated for #${appId}.`, 'success');
  };

  // Register new vehicle (from multi-step form or Admin unlimited assignment)
  const handleCreateApplication = (newRecord, autoApprove = false) => {
    const nextId = applications.reduce((max, a) => Math.max(max, a.appId), 92) + 1;
    const cleanEn = (newRecord.plateLettersEn || '').toUpperCase().trim();
    const cleanNum = (newRecord.plateNumbers || '').trim();
    const qrToken = `VMS-QR-${String(nextId).padStart(4, '0')}-${cleanEn || 'PLT'}${cleanNum}`;
    const created = {
      ...newRecord,
      appId: nextId,
      submittedAt: formatCurrentTimestamp(),
      status: autoApprove ? 'Approved' : 'Pending Security Clearance',
      workflowType: 'Vehicle Access Pass',
      formVariant: autoApprove ? 'Admin Direct Assignment' : 'Full Registration',
      permitNumber: autoApprove ? `VMS-2026-${String(nextId).padStart(4, '0')}` : '',
      qrToken,
      submittedBy: autoApprove ? 'Administrator' : userRole
    };
    setApplications((prev) => [created, ...prev]);
    showToast(
      autoApprove
        ? `Vehicle #${nextId} assigned and Approved immediately.`
        : `Application #${nextId} submitted for security clearance.`,
      'success'
    );
    return created;
  };

  // Add to Non Grata
  const handleAddNonGrata = (entry) => {
    const newId = `NG-${101 + nonGrataList.length}`;
    const newBan = {
      id: newId,
      plateLettersAr: entry.plateLettersAr.trim(),
      plateLettersEn: entry.plateLettersEn.toUpperCase().trim(),
      plateNumbers: entry.plateNumbers.trim(),
      govIdNumber: entry.govIdNumber.trim(),
      fullName: entry.fullName.trim() || 'Flagged Individual',
      organization: entry.organization || 'External / Unspecified',
      reason: entry.reason.trim(),
      dateFlagged: new Date().toISOString().split('T')[0]
    };

    setNonGrataList((prev) => [newBan, ...prev]);

    // Sync any matching applications to Non Grata status
    setApplications((prev) =>
      prev.map((app) => {
        const plateMatch =
          newBan.plateNumbers &&
          app.plateNumbers.trim() === newBan.plateNumbers &&
          (!newBan.plateLettersEn ||
            app.plateLettersEn.toUpperCase() === newBan.plateLettersEn);
        const govMatch =
          newBan.govIdNumber && app.govIdNumber.trim() === newBan.govIdNumber;
        if (plateMatch || govMatch) {
          return { ...app, status: 'Non Grata', permitNumber: 'REVOKED' };
        }
        return app;
      })
    );

    showToast(`Added ${newBan.plateNumbers || newBan.govIdNumber} to Non Grata blacklist.`, 'error');
  };

  // Lift ban
  const handleLiftBan = (banId) => {
    const target = nonGrataList.find((b) => b.id === banId);
    setNonGrataList((prev) => prev.filter((b) => b.id !== banId));
    if (target) {
      setApplications((prev) =>
        prev.map((app) => {
          const plateMatch =
            target.plateNumbers &&
            app.plateNumbers.trim() === target.plateNumbers &&
            (!target.plateLettersEn ||
              app.plateLettersEn.toUpperCase() === target.plateLettersEn);
          const govMatch =
            target.govIdNumber && app.govIdNumber.trim() === target.govIdNumber;
          if ((plateMatch || govMatch) && app.status === 'Non Grata') {
            return {
              ...app,
              status: 'Pending Security Clearance',
              permitNumber: ''
            };
          }
          return app;
        })
      );
    }
    showToast(`Ban ${banId} lifted. Record returned to Pending review.`, 'info');
  };

  // Header metadata per active view
  const pageHeaderMeta = {
    dashboard: {
      title: 'Action Dashboard',
      subtitle: 'Review and manage pending vehicle clearances and workflow approvals.'
    },
    register: {
      title: 'Vehicle Registration Form',
      subtitle: 'Register authorized personnel vehicles and upload consolidated compliance documents.'
    },
    gate: {
      title: 'Gate Security Scanner',
      subtitle: 'Verify license plates, QR passes, and employee cards in real time at site entry gates.'
    },
    admin: {
      title: 'Admin Control Center',
      subtitle: 'Monitor fleet allocations, manage organizations, assign vehicles, and export audit reports.'
    },
    nongrata: {
      title: 'Non Grata Registry',
      subtitle: 'Manage site-banned vehicles and individuals flagged for immediate entry denial.'
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Action Dashboard', icon: LayoutGrid },
    { id: 'register', label: 'Vehicle Registration Form', icon: Car },
    { id: 'gate', label: 'Gate Security Scanner', icon: ScanLine },
    { id: 'admin', label: 'Admin', icon: Settings },
    { id: 'nongrata', label: 'Non Grata', icon: Ban }
  ];

  // Signed-out Portal Screen
  if (isSignedOut) {
    return (
      <div className="min-h-screen bg-[#0F294A] flex items-center justify-center p-4 font-sans">
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-8">
          <div className="flex items-center gap-2.5 mb-2">
            <svg width="16" height="16" viewBox="0 0 16 16" className="text-[#0F294A] shrink-0">
              <polygon points="8,1 15,8 8,15 1,8" fill="currentColor" />
            </svg>
            <span className="text-xl font-bold text-[#0F294A] tracking-tight">Ta&apos;awon P3: VMS</span>
          </div>
          <p className="text-sm text-slate-500 mb-6">
            Vehicle Access Management System — Select an account role to sign back in.
          </p>
          <div className="space-y-3">
            {[
              {
                role: 'Administrator',
                desc: 'Full approvals, company setup, exports & Non Grata controls'
              },
              {
                role: 'Gate Security',
                desc: 'Live gate plate search, QR/card scan & Non Grata alerts'
              },
              {
                role: 'Employee',
                desc: 'Submit vehicle registrations & view application statuses'
              }
            ].map((item) => (
              <button
                key={item.role}
                onClick={() => {
                  setUserRole(item.role);
                  setIsSignedOut(false);
                  setActiveTab(item.role === 'Gate Security' ? 'gate' : item.role === 'Employee' ? 'register' : 'dashboard');
                }}
                className="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-[#0F294A] hover:bg-slate-50 transition flex items-center justify-between group"
              >
                <div>
                  <div className="font-semibold text-slate-800 group-hover:text-[#0F294A]">
                    Sign in as {item.role}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#0F294A]" />
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const currentMeta = pageHeaderMeta[activeTab] || pageHeaderMeta.dashboard;

  return (
    <div className="min-h-screen flex bg-[#F4F6F9] font-sans text-slate-800">
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* ==================================================================== */}
      {/* LEFT SIDEBAR (Fixed 256px / w-64, Deep Corporate Navy #0F294A)       */}
      {/* ==================================================================== */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 shrink-0 bg-[#0F294A] text-white flex flex-col transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top Branding */}
        <div className="px-5 pt-5 pb-6 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <svg width="13" height="13" viewBox="0 0 16 16" className="text-white shrink-0">
                <polygon points="8,1 15,8 8,15 1,8" fill="currentColor" />
              </svg>
              <span className="text-[17px] font-bold tracking-tight text-white leading-none">
                Ta&apos;awon P3: VMS
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5 pl-0.5 font-normal">
              Vehicle Management System
            </p>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1 text-slate-400 hover:text-white"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const allowed = canAccessTab(item.id);
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-5 py-3 text-sm transition-colors text-left ${
                  isActive
                    ? 'bg-[#1B3B66] text-white font-semibold'
                    : 'text-[#94A3B8] hover:text-white hover:bg-[#1B3B66]/40 font-normal'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-[17px] h-[17px] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {!allowed && (
                  <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" title="Restricted for current role" />
                )}
              </button>
            );
          })}

          {/* Dimmed Coming Soon Item */}
          <div
            className="w-full flex items-center gap-3 px-5 py-3 text-sm text-[#94A3B8]/40 cursor-not-allowed select-none"
            aria-disabled="true"
          >
            <Camera className="w-[17px] h-[17px] shrink-0" />
            <span className="truncate">Plate OCR Scanner (Coming Soon)</span>
          </div>
        </nav>

        {/* Compact Sidebar Status Footer */}
        <div className="p-4 border-t border-white/10 text-[11px] text-slate-400">
          <div className="flex items-center justify-between">
            <span>Database Sync</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Live ({applications.length})
            </span>
          </div>
        </div>
      </aside>

      {/* ==================================================================== */}
      {/* RIGHT MAIN COLUMN (Connected Navy Header + Cool-Gray Workspace)      */}
      {/* ==================================================================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar — Seamless #0F294A connection with Sidebar */}
        <header className="bg-[#0F294A] text-white px-5 sm:px-8 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-start gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden mt-1 p-1.5 rounded-md bg-white/10 text-white hover:bg-white/20"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-[22px] font-bold tracking-tight text-white leading-tight">
                {currentMeta.title}
              </h1>
              <p className="text-xs sm:text-[13px] text-slate-300 mt-1">
                {currentMeta.subtitle}
              </p>
            </div>
          </div>

          {/* Right: Role Switcher Pill + User Stack + Sign out */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 md:justify-end">
            {/* Compact RBAC Role Switcher Pill */}
            <div
              className="inline-flex items-center bg-[#091B33] border border-slate-600/60 rounded-full p-0.5 text-[11px]"
              role="group"
              aria-label="Switch Role to test RBAC"
            >
              {['Administrator', 'Gate Security', 'Employee'].map((roleOption) => {
                const active = userRole === roleOption;
                return (
                  <button
                    key={roleOption}
                    onClick={() => handleRoleChange(roleOption)}
                    className={`px-2.5 py-1 rounded-full transition-colors font-medium ${
                      active
                        ? 'bg-[#2563EB] text-white shadow-sm'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {roleOption}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 pl-1">
              <div className="text-right leading-tight">
                <div className="text-[13px] font-semibold text-white">
                  Omar Abdulaziz Almaqhawi
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">{userRole}</div>
              </div>
              <button
                onClick={() => setIsSignedOut(true)}
                className="px-3 py-1.5 text-xs font-medium text-slate-200 border border-slate-500/60 rounded-md hover:bg-white/10 transition-colors inline-flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5 hidden sm:inline" />
                Sign out
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace Canvas (#F4F6F9) */}
        <main className="flex-1 p-5 sm:p-8 overflow-x-hidden">
          {!canAccessTab(activeTab) ? (
            <RestrictedAccessCard
              role={userRole}
              moduleName={currentMeta.title}
              onSwitchToAdmin={() => handleRoleChange('Administrator')}
            />
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <ActionDashboard
                  applications={applications}
                  userRole={userRole}
                  onView={(app) => setSelectedApp(app)}
                  onApprove={handleApprove}
                  onReject={handleReject}
                  onRefresh={() => showToast('Application list synchronized.', 'info')}
                />
              )}

              {activeTab === 'register' && (
                <VehicleRegistrationForm
                  companies={companies}
                  onSubmitApplication={(data) => handleCreateApplication(data, false)}
                  onGoToDashboard={() => setActiveTab('dashboard')}
                />
              )}

              {activeTab === 'gate' && (
                <GateSecurityScanner
                  applications={applications}
                  nonGrataList={nonGrataList}
                />
              )}

              {activeTab === 'admin' && (
                <AdminPanel
                  applications={applications}
                  companies={companies}
                  nonGrataList={nonGrataList}
                  onAddCompany={(name) => {
                    const trimmed = name.trim();
                    if (!trimmed) return;
                    if (companies.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
                      showToast('Company already exists in dropdown list.', 'warning');
                      return;
                    }
                    setCompanies((prev) => [...prev, trimmed]);
                    showToast(`Added "${trimmed}" to active organizations.`, 'success');
                  }}
                  onRemoveCompany={(name) => {
                    if (companies.length <= 1) {
                      showToast('At least one organization must remain.', 'warning');
                      return;
                    }
                    setCompanies((prev) => prev.filter((c) => c !== name));
                    showToast(`Removed "${name}" from organization dropdown.`, 'info');
                  }}
                  onAssignVehicle={(data) => handleCreateApplication(data, true)}
                  onExportSuccess={() =>
                    showToast('Exported full 34-column Excel CSV report.', 'success')
                  }
                />
              )}

              {activeTab === 'nongrata' && (
                <NonGrataPanel
                  nonGrataList={nonGrataList}
                  userRole={userRole}
                  onAddBan={handleAddNonGrata}
                  onLiftBan={handleLiftBan}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Application Detail Modal */}
      {selectedApp && (
        <ApplicationDetailModal
          app={selectedApp}
          userRole={userRole}
          onClose={() => setSelectedApp(null)}
          onApprove={handleApprove}
          onReject={handleReject}
          onUpdatePermit={handleUpdatePermit}
        />
      )}

      {/* Floating Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 animate-fade-in">
          <div
            className={`px-4 py-3 rounded-xl shadow-lg border text-sm font-medium flex items-center gap-2.5 ${
              toast.tone === 'error'
                ? 'bg-red-950 text-red-50 border-red-800'
                : toast.tone === 'warning'
                ? 'bg-amber-50 text-amber-900 border-amber-200'
                : toast.tone === 'info'
                ? 'bg-[#0F294A] text-white border-slate-700'
                : 'bg-emerald-950 text-emerald-50 border-emerald-800'
            }`}
          >
            {toast.tone === 'error' ? (
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
            ) : toast.tone === 'warning' ? (
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// RBAC RESTRICTED ACCESS CARD
// ============================================================================

function RestrictedAccessCard({ role, moduleName, onSwitchToAdmin }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-10 max-w-xl mx-auto text-center mt-6">
      <div className="w-14 h-14 rounded-full bg-slate-100 text-[#0F294A] flex items-center justify-center mx-auto mb-4">
        <Lock className="w-6 h-6" />
      </div>
      <h2 className="text-lg font-bold text-slate-900">Access Restricted by RBAC</h2>
      <p className="text-sm text-slate-500 mt-2 leading-relaxed">
        Your current active role (<span className="font-semibold text-slate-700">{role}</span>) does
        not have permission to access <span className="font-semibold text-slate-700">{moduleName}</span>.
      </p>
      <button
        onClick={onSwitchToAdmin}
        className="mt-6 px-4 py-2 bg-[#0F294A] hover:bg-[#1B3B66] text-white text-sm font-medium rounded-lg transition-colors"
      >
        Switch Role to Administrator
      </button>
    </div>
  );
}

// ============================================================================
// MODULE 1: ACTION DASHBOARD
// ============================================================================

function ActionDashboard({ applications, userRole, onView, onApprove, onReject, onRefresh }) {
  const [filterTab, setFilterTab] = useState('pending'); // 'pending' | 'approved' | 'all'
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [spinning, setSpinning] = useState(false);

  const counts = useMemo(
    () => ({
      pending: applications.filter((a) => a.status === 'Pending Security Clearance').length,
      approved: applications.filter((a) => a.status === 'Approved').length,
      all: applications.length
    }),
    [applications]
  );

  const filteredApps = useMemo(() => {
    if (filterTab === 'pending') {
      return applications.filter((a) => a.status === 'Pending Security Clearance');
    }
    if (filterTab === 'approved') {
      return applications.filter((a) => a.status === 'Approved');
    }
    return applications;
  }, [applications, filterTab]);

  const totalPages = Math.max(1, Math.ceil(filteredApps.length / rowsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * rowsPerPage;
  const paginatedApps = filteredApps.slice(startIdx, startIdx + rowsPerPage);

  const handleRefreshClick = () => {
    setSpinning(true);
    onRefresh();
    setTimeout(() => setSpinning(false), 500);
  };

  const cardTitle =
    filterTab === 'pending'
      ? 'Pending Applications'
      : filterTab === 'approved'
      ? 'Approved Vehicles'
      : 'All Vehicle Applications';

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Card Header */}
      <div className="px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100">
        <div className="flex flex-wrap items-center gap-4">
          <h2 className="text-[17px] font-semibold text-slate-900">{cardTitle}</h2>

          {/* Filter Pills */}
          <div className="inline-flex items-center bg-slate-100 rounded-lg p-0.5 text-xs">
            {[
              { id: 'pending', label: 'Pending', count: counts.pending },
              { id: 'approved', label: 'Approved', count: counts.approved },
              { id: 'all', label: 'All', count: counts.all }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setFilterTab(tab.id);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-md font-medium transition-all flex items-center gap-1.5 ${
                  filterTab === tab.id
                    ? 'bg-white text-[#0F294A] shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    filterTab === tab.id
                      ? 'bg-[#0F294A]/10 text-[#0F294A]'
                      : 'bg-slate-200/80 text-slate-600'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleRefreshClick}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors"
        >
          <RotateCw className={`w-3.5 h-3.5 text-slate-500 ${spinning ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Read-only banner for non-Admin roles */}
      {userRole !== 'Administrator' && (
        <div className="px-6 py-2.5 bg-blue-50/70 border-b border-blue-100 text-xs text-blue-800 flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 shrink-0" />
          <span>
            Viewing in <strong>{userRole}</strong> mode. Approval and rejection actions require
            Administrator privileges.
          </span>
        </div>
      )}

      {/* Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3.5 pl-6 pr-3 whitespace-nowrap">APP ID</th>
              <th className="py-3.5 px-3 whitespace-nowrap">DATE SUBMITTED</th>
              <th className="py-3.5 px-3 whitespace-nowrap">FULL NAME</th>
              <th className="py-3.5 px-3 whitespace-nowrap">ORGANIZATION</th>
              <th className="py-3.5 px-3 whitespace-nowrap">PLATE NO.</th>
              <th className="py-3.5 px-3 whitespace-nowrap">CURRENT STATUS</th>
              <th className="py-3.5 pl-3 pr-6 whitespace-nowrap">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[13px]">
            {paginatedApps.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-400 text-sm">
                  No vehicle applications found in this category.
                </td>
              </tr>
            ) : (
              paginatedApps.map((app) => (
                <tr key={app.appId} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 pl-6 pr-3 whitespace-nowrap">
                    <button
                      onClick={() => onView(app)}
                      className="text-[#2563EB] hover:text-blue-800 font-semibold hover:underline"
                    >
                      #{app.appId}
                    </button>
                  </td>
                  <td className="py-3.5 px-3 text-slate-500 whitespace-nowrap text-xs">
                    {app.submittedAt}
                  </td>
                  <td className="py-3.5 px-3 font-medium text-slate-800 whitespace-nowrap">
                    {app.fullName}
                  </td>
                  <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                    {app.organization}
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-xs font-mono font-semibold text-slate-700">
                      <span>
                        {app.plateLettersEn} {app.plateNumbers}
                      </span>
                      {app.plateLettersAr && (
                        <span className="text-slate-400 font-sans font-normal" dir="rtl">
                          ({app.plateLettersAr})
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-medium ${getStatusPillClasses(
                        app.status
                      )}`}
                    >
                      {app.status}
                    </span>
                  </td>
                  <td className="py-3.5 pl-3 pr-6 whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => onView(app)}
                        className="px-3 py-1.5 rounded-md text-xs font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                      >
                        View
                      </button>
                      <button
                        onClick={() => onApprove(app.appId)}
                        disabled={
                          userRole !== 'Administrator' ||
                          app.status === 'Approved' ||
                          app.status === 'Non Grata'
                        }
                        className="px-3 py-1.5 rounded-md text-xs font-medium bg-emerald-50 text-emerald-600 hover:bg-emerald-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => onReject(app.appId)}
                        disabled={
                          userRole !== 'Administrator' ||
                          app.status === 'Rejected' ||
                          app.status === 'Non Grata'
                        }
                        className="px-3 py-1.5 rounded-md text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer Pagination Bar */}
      <div className="px-6 py-4 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span className="uppercase tracking-wider text-[11px] font-medium text-slate-500">
            ROWS PER PAGE
          </span>
          <select
            value={rowsPerPage}
            onChange={(e) => {
              setRowsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="border border-slate-200 rounded-md px-2 py-1 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={safePage <= 1}
            className="px-2.5 py-1 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            &lsaquo; Prev
          </button>
          <span className="text-slate-600">
            Showing{' '}
            <strong className="font-semibold text-slate-800">
              {filteredApps.length === 0 ? 0 : startIdx + 1}–
              {Math.min(startIdx + rowsPerPage, filteredApps.length)}
            </strong>{' '}
            of <strong className="font-semibold text-slate-800">{filteredApps.length}</strong>
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage >= totalPages}
            className="px-2.5 py-1 rounded-md border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Next &rsaquo;
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// APPLICATION DETAIL MODAL
// ============================================================================

function ApplicationDetailModal({ app, userRole, onClose, onApprove, onReject, onUpdatePermit }) {
  const [permitInput, setPermitInput] = useState(app.permitNumber || '');

  useEffect(() => {
    setPermitInput(app.permitNumber || '');
  }, [app]);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[1px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-[#0F294A] text-white px-6 py-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-base font-bold">Application #{app.appId}</span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${getStatusPillClasses(
                  app.status
                )}`}
              >
                {app.status}
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">Submitted {app.submittedAt}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Top Plate + QR + Permit Strip */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center bg-[#F8FAFC] p-5 rounded-xl border border-slate-200">
            <div className="md:col-span-2 space-y-3">
              <div>
                <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                  Registered Plate (English / Arabic)
                </div>
                <div className="mt-1.5 inline-flex items-center divide-x divide-slate-300 bg-white border-2 border-[#0F294A] rounded-lg overflow-hidden shadow-sm">
                  <div className="px-4 py-2 font-mono text-lg font-extrabold tracking-widest text-[#0F294A]">
                    {app.plateLettersEn} {app.plateNumbers}
                  </div>
                  <div className="px-4 py-2 text-lg font-bold text-slate-800" dir="rtl">
                    {app.plateLettersAr || '—'} {app.plateNumbers}
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-600">
                <span className="font-semibold text-slate-800">Registration (Istimara):</span>{' '}
                {app.registrationInfo || 'Not specified'}
              </div>

              {/* Permit Number Editor */}
              <div className="pt-1">
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-slate-500 mb-1">
                  Assigned Permit Number
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={permitInput}
                    onChange={(e) => setPermitInput(e.target.value)}
                    disabled={userRole !== 'Administrator'}
                    placeholder="e.g. VMS-2026-0092"
                    className="flex-1 px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white disabled:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                  />
                  {userRole === 'Administrator' && (
                    <button
                      onClick={() => onUpdatePermit(app.appId, permitInput)}
                      className="px-3 py-1.5 text-xs font-semibold bg-[#0F294A] hover:bg-[#1B3B66] text-white rounded-lg transition-colors"
                    >
                      Save Permit
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <QrCodeSvg value={app.qrToken} size={118} />
            </div>
          </div>

          {/* Structured Metadata Grids */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F294A] border-b border-slate-200 pb-1.5">
                Employee & Identification
              </h3>
              <DetailRow label="Full Name" value={app.fullName} />
              <DetailRow label="Employee Card Code" value={app.employeeCardCode} mono />
              <DetailRow label="Employee #" value={app.employeeNumber || '—'} />
              <DetailRow label="Gov ID" value={`${app.govIdType}: ${app.govIdNumber}`} />
              <DetailRow label="Driver's ID" value={app.driversIdNumber || '—'} />
              <DetailRow label="Passport #" value={app.passportNumber || '—'} />
              <DetailRow label="Nationality / Gender" value={`${app.nationality || '—'} / ${app.gender || '—'}`} />
              <DetailRow label="Mobile / WhatsApp" value={`${app.mobile} / ${app.whatsapp || '—'}`} />
              <DetailRow label="Email" value={app.email || '—'} />
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F294A] border-b border-slate-200 pb-1.5">
                Organization & Compliance Expiries
              </h3>
              <DetailRow label="Organization" value={app.organization} />
              <DetailRow label="Subcontractor" value={app.subcontractor || '—'} />
              <DetailRow label="3rd-Party Sponsor" value={`${app.thirdPartySponsor} (${app.sponsorName || '—'})`} />
              <DetailRow label="Job / Trade" value={app.jobTrade || '—'} />
              <DetailRow label="Reports To" value={app.reportsTo || '—'} />
              <DetailRow label="Safety Induction" value={app.safetyInductionDate || '—'} />
              <DetailRow
                label="Iqama Expiry"
                value={app.iqamaExpiry || '—'}
                alert={isDateExpired(app.iqamaExpiry)}
              />
              <DetailRow
                label="Passport Expiry"
                value={app.passportExpiry || '—'}
                alert={isDateExpired(app.passportExpiry)}
              />
              <DetailRow
                label="Insurance Expiry"
                value={app.insuranceExpiry || '—'}
                alert={isDateExpired(app.insuranceExpiry)}
              />
            </div>
          </div>

          {/* Consolidated PDF Attachment Badge */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-blue-50/70 border border-blue-200/70">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-white border border-blue-200 flex items-center justify-center text-red-600 shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-900">
                  Consolidated Compliance Packet (PDF)
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {app.documentsPdfName || 'Consolidated_Vehicle_Docs.pdf'}
                  {app.vehiclePhotoName ? ` • Photo: ${app.vehiclePhotoName}` : ''}
                </div>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-white border border-blue-200 text-[11px] font-semibold text-blue-700">
              Verified PDF Attachment
            </span>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-300 rounded-lg bg-white"
          >
            Close
          </button>
          {userRole === 'Administrator' && app.status !== 'Non Grata' && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onReject(app.appId)}
                disabled={app.status === 'Rejected'}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 disabled:opacity-40"
              >
                Reject Application
              </button>
              <button
                onClick={() => onApprove(app.appId, permitInput)}
                disabled={app.status === 'Approved'}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40"
              >
                Approve & Issue Permit
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value, mono = false, alert = false }) {
  return (
    <div className="flex items-baseline justify-between gap-4 text-xs">
      <span className="text-slate-500 shrink-0">{label}</span>
      <span
        className={`text-right font-medium truncate ${
          alert ? 'text-red-600 font-bold' : 'text-slate-800'
        } ${mono ? 'font-mono' : ''}`}
      >
        {value} {alert ? '(Expired)' : ''}
      </span>
    </div>
  );
}

// ============================================================================
// MODULE 2: VEHICLE REGISTRATION FORM (3-STEP)
// ============================================================================

function VehicleRegistrationForm({ companies, onSubmitApplication, onGoToDashboard }) {
  const [step, setStep] = useState(1);
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [validationError, setValidationError] = useState('');

  const initialForm = {
    // Step 1
    organization: companies[0] || '',
    subcontractor: '',
    thirdPartySponsor: 'No',
    sponsorName: '',
    jobTrade: '',
    employeeNumber: '',
    employeeCardCode: '',
    reportsTo: '',
    dateJoined: '',
    safetyInductionDate: '',
    // Step 2
    fullName: '',
    email: '',
    mobile: '',
    whatsapp: '',
    govIdType: 'Iqama',
    govIdNumber: '',
    driversIdNumber: '',
    passportNumber: '',
    nationality: '',
    gender: 'Male',
    dateOfBirth: '',
    language: 'Arabic / English',
    iqamaExpiry: '',
    passportExpiry: '',
    insuranceExpiry: '',
    // Step 3
    plateLettersAr: '',
    plateLettersEn: '',
    plateNumbers: '',
    registrationInfo: '',
    vehiclePhotoName: '',
    documentsPdfName: ''
  };

  const [form, setForm] = useState(initialForm);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (validationError) setValidationError('');
  };

  const handleNext = () => {
    if (step === 1) {
      if (!form.organization) {
        setValidationError('Please select an Organization before continuing.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!form.fullName.trim() || !form.mobile.trim() || !form.govIdNumber.trim()) {
        setValidationError('Full Name, Mobile Number, and Gov ID Number are required.');
        return;
      }
      setStep(3);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.plateNumbers.trim() || (!form.plateLettersEn.trim() && !form.plateLettersAr.trim())) {
      setValidationError(
        'Please enter Plate Numbers and at least English or Arabic Plate Letters.'
      );
      return;
    }
    const created = onSubmitApplication({
      ...form,
      employeeCardCode:
        form.employeeCardCode.trim() || `EMP-${Math.floor(1100 + Math.random() * 8800)}`
    });
    setSubmittedRecord(created);
  };

  const handleReset = () => {
    setForm({ ...initialForm, organization: companies[0] || '' });
    setStep(1);
    setSubmittedRecord(null);
    setValidationError('');
  };

  if (submittedRecord) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm max-w-2xl mx-auto p-8 text-center">
        <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Vehicle Registration Submitted</h2>
        <p className="text-sm text-slate-500 mt-1.5">
          Application <strong className="text-[#2563EB]">#{submittedRecord.appId}</strong> has been
          queued for Security Clearance.
        </p>

        <div className="my-6 flex flex-col items-center">
          <QrCodeSvg value={submittedRecord.qrToken} size={148} />
        </div>

        <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 text-left text-xs space-y-2 max-w-md mx-auto mb-6">
          <DetailRow label="Driver Name" value={submittedRecord.fullName} />
          <DetailRow label="Organization" value={submittedRecord.organization} />
          <DetailRow label="Employee Card" value={submittedRecord.employeeCardCode} mono />
          <DetailRow
            label="Plate Number"
            value={`${submittedRecord.plateLettersEn} ${submittedRecord.plateNumbers} (${submittedRecord.plateLettersAr})`}
          />
          <DetailRow
            label="Consolidated PDF"
            value={submittedRecord.documentsPdfName || 'Attached'}
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={handleReset}
            className="px-5 py-2.5 bg-[#0F294A] hover:bg-[#1B3B66] text-white text-sm font-semibold rounded-lg transition-colors"
          >
            Register Another Vehicle
          </button>
          <button
            onClick={onGoToDashboard}
            className="px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-sm font-semibold rounded-lg transition-colors"
          >
            View in Action Dashboard
          </button>
        </div>
      </div>
    );
  }

  const stepsMeta = [
    { num: 1, title: 'Organization & Role', icon: Building2 },
    { num: 2, title: 'Employee & ID Details', icon: User },
    { num: 3, title: 'Vehicle & Documents', icon: Car }
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm max-w-4xl mx-auto overflow-hidden">
      {/* Stepper Header */}
      <div className="px-6 py-5 bg-[#F8FAFC] border-b border-slate-200">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {stepsMeta.map((s) => {
            const Icon = s.icon;
            const active = step === s.num;
            const done = step > s.num;
            return (
              <div
                key={s.num}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-colors ${
                  active
                    ? 'bg-white border-[#0F294A] shadow-sm'
                    : done
                    ? 'bg-emerald-50/60 border-emerald-200'
                    : 'bg-white/60 border-slate-200 opacity-70'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                    active
                      ? 'bg-[#0F294A] text-white'
                      : done
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {done ? <Check className="w-4 h-4" /> : s.num}
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                    Step {s.num}
                  </div>
                  <div className="text-xs font-semibold text-slate-800 truncate flex items-center gap-1.5">
                    <Icon className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    {s.title}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Form Content */}
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {validationError && (
          <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* STEP 1: Organization & Role */}
        {step === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField label="Organization *">
              <select
                value={form.organization}
                onChange={(e) => updateField('organization', e.target.value)}
                className="form-input-vms"
              >
                {companies.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Subcontractor Name">
              <input
                type="text"
                value={form.subcontractor}
                onChange={(e) => updateField('subcontractor', e.target.value)}
                placeholder="e.g. Al-Binaa Civil Works"
                className="form-input-vms"
              />
            </FormField>

            <FormField label="3rd-Party Sponsor">
              <select
                value={form.thirdPartySponsor}
                onChange={(e) => updateField('thirdPartySponsor', e.target.value)}
                className="form-input-vms"
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </FormField>

            <FormField label="Sponsor Name">
              <input
                type="text"
                value={form.sponsorName}
                onChange={(e) => updateField('sponsorName', e.target.value)}
                placeholder="Sponsor company / entity name"
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Job / Trade">
              <input
                type="text"
                value={form.jobTrade}
                onChange={(e) => updateField('jobTrade', e.target.value)}
                placeholder="e.g. Site Engineer, HSE Officer"
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Employee # (Optional)">
              <input
                type="text"
                value={form.employeeNumber}
                onChange={(e) => updateField('employeeNumber', e.target.value)}
                placeholder="e.g. SBG-4412"
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Employee Card Code (For Gate Scan)">
              <input
                type="text"
                value={form.employeeCardCode}
                onChange={(e) => updateField('employeeCardCode', e.target.value)}
                placeholder="e.g. EMP-1055 (Auto-generated if blank)"
                className="form-input-vms font-mono"
              />
            </FormField>

            <FormField label="Reports To">
              <input
                type="text"
                value={form.reportsTo}
                onChange={(e) => updateField('reportsTo', e.target.value)}
                placeholder="Direct manager / engineer"
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Date Joined">
              <input
                type="date"
                value={form.dateJoined}
                onChange={(e) => updateField('dateJoined', e.target.value)}
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Safety Induction Date">
              <input
                type="date"
                value={form.safetyInductionDate}
                onChange={(e) => updateField('safetyInductionDate', e.target.value)}
                className="form-input-vms"
              />
            </FormField>
          </div>
        )}

        {/* STEP 2: Employee & ID Details */}
        {step === 2 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <FormField label="Full Name *">
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="Full legal name as per ID"
                  className="form-input-vms"
                />
              </FormField>
            </div>

            <FormField label="Gender">
              <select
                value={form.gender}
                onChange={(e) => updateField('gender', e.target.value)}
                className="form-input-vms"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </FormField>

            <FormField label="Email Address">
              <input
                type="email"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                placeholder="name@company.com"
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Mobile Number *">
              <input
                type="tel"
                value={form.mobile}
                onChange={(e) => updateField('mobile', e.target.value)}
                placeholder="+966 5X XXX XXXX"
                className="form-input-vms"
              />
            </FormField>

            <FormField label="WhatsApp Number">
              <input
                type="tel"
                value={form.whatsapp}
                onChange={(e) => updateField('whatsapp', e.target.value)}
                placeholder="+966 5X XXX XXXX"
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Gov ID Type">
              <select
                value={form.govIdType}
                onChange={(e) => updateField('govIdType', e.target.value)}
                className="form-input-vms"
              >
                <option value="Iqama">Iqama</option>
                <option value="National ID">National ID</option>
              </select>
            </FormField>

            <FormField label="Gov ID Number *">
              <input
                type="text"
                value={form.govIdNumber}
                onChange={(e) => updateField('govIdNumber', e.target.value)}
                placeholder="10-digit ID number"
                className="form-input-vms font-mono"
              />
            </FormField>

            <FormField label="Driver's ID Number">
              <input
                type="text"
                value={form.driversIdNumber}
                onChange={(e) => updateField('driversIdNumber', e.target.value)}
                placeholder="e.g. DL-901283"
                className="form-input-vms font-mono"
              />
            </FormField>

            <FormField label="Passport Number">
              <input
                type="text"
                value={form.passportNumber}
                onChange={(e) => updateField('passportNumber', e.target.value)}
                placeholder="Passport #"
                className="form-input-vms font-mono"
              />
            </FormField>

            <FormField label="Nationality">
              <input
                type="text"
                value={form.nationality}
                onChange={(e) => updateField('nationality', e.target.value)}
                placeholder="e.g. Saudi, Egyptian, Indian"
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Date of Birth">
              <input
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => updateField('dateOfBirth', e.target.value)}
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Language">
              <input
                type="text"
                value={form.language}
                onChange={(e) => updateField('language', e.target.value)}
                placeholder="Arabic / English"
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Iqama Expiry">
              <input
                type="date"
                value={form.iqamaExpiry}
                onChange={(e) => updateField('iqamaExpiry', e.target.value)}
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Passport Expiry">
              <input
                type="date"
                value={form.passportExpiry}
                onChange={(e) => updateField('passportExpiry', e.target.value)}
                className="form-input-vms"
              />
            </FormField>

            <FormField label="Insurance Expiry">
              <input
                type="date"
                value={form.insuranceExpiry}
                onChange={(e) => updateField('insuranceExpiry', e.target.value)}
                className="form-input-vms"
              />
            </FormField>
          </div>
        )}

        {/* STEP 3: Vehicle & Consolidated Documents */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200/70 text-xs text-blue-900">
              <strong>License Plate Standard:</strong> Enter 3 letters (Arabic &amp; English) and
              3–4 digits{' '}
              <span className="font-semibold">
                (According to Vehicle Registration / طبقاً لاستمارة السيارة)
              </span>
              .
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField label="Plate Letters (Arabic - 3 Letters)">
                <input
                  type="text"
                  dir="rtl"
                  maxLength={7}
                  value={form.plateLettersAr}
                  onChange={(e) => updateField('plateLettersAr', e.target.value)}
                  placeholder="أ ب ج"
                  className="form-input-vms text-center text-base font-bold tracking-widest"
                />
              </FormField>

              <FormField label="Plate Letters (English - 3 Letters) *">
                <input
                  type="text"
                  maxLength={3}
                  value={form.plateLettersEn}
                  onChange={(e) => updateField('plateLettersEn', e.target.value.toUpperCase())}
                  placeholder="ABC"
                  className="form-input-vms text-center text-base font-mono font-bold tracking-widest uppercase"
                />
              </FormField>

              <FormField label="Plate Numbers (3-4 Digits) *">
                <input
                  type="text"
                  maxLength={4}
                  value={form.plateNumbers}
                  onChange={(e) =>
                    updateField('plateNumbers', e.target.value.replace(/[^0-9]/g, ''))
                  }
                  placeholder="1234"
                  className="form-input-vms text-center text-base font-mono font-bold tracking-widest"
                />
              </FormField>
            </div>

            <FormField label="Vehicle Registration Info (Istimara — Make, Model, Year, Color)">
              <input
                type="text"
                value={form.registrationInfo}
                onChange={(e) => updateField('registrationInfo', e.target.value)}
                placeholder="e.g. Toyota Hilux 2025 - White (Istimara #IST-44210)"
                className="form-input-vms"
              />
            </FormField>

            {/* Single Consolidated PDF Dropzone */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Upload All Required Documents (Consolidated PDF)
              </label>
              <label className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed border-slate-300 hover:border-[#0F294A] rounded-xl bg-[#F8FAFC] hover:bg-blue-50/40 cursor-pointer transition-colors">
                <Upload className="w-7 h-7 text-[#0F294A] mb-2" />
                <span className="text-sm font-semibold text-slate-800">
                  {form.documentsPdfName
                    ? form.documentsPdfName
                    : 'Click to Upload Consolidated PDF (Iqama, License, Istimara, Insurance)'}
                </span>
                <span className="text-xs text-slate-500 mt-1">
                  Single `.pdf` file containing all required vehicle &amp; driver documents (Max 15MB)
                </span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) updateField('documentsPdfName', file.name);
                  }}
                />
              </label>
              {form.documentsPdfName && (
                <div className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700">
                  <FileText className="w-3.5 h-3.5" />
                  <span>Attached: {form.documentsPdfName}</span>
                </div>
              )}
            </div>

            {/* Optional Vehicle Photo */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Vehicle Photo <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <div className="flex items-center gap-3">
                <label className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer inline-flex items-center gap-2">
                  <Camera className="w-4 h-4 text-slate-500" />
                  Choose Vehicle Image
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) updateField('vehiclePhotoName', file.name);
                    }}
                  />
                </label>
                <span className="text-xs text-slate-500">
                  {form.vehiclePhotoName || 'No photo selected'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Step Navigation Footer */}
        <div className="pt-5 border-t border-slate-200 flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => {
                setValidationError('');
                setStep((s) => s - 1);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>
          ) : (
            <span className="text-xs text-slate-400">Fields marked with * are required</span>
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#0F294A] hover:bg-[#1B3B66] rounded-lg transition-colors"
            >
              Next Step
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              Submit Vehicle Registration
            </button>
          )}
        </div>
      </form>

      {/* Shared Scoped Input Utility */}
      <style>{`
        .form-input-vms {
          width: 100%;
          padding: 0.55rem 0.75rem;
          font-size: 0.8125rem;
          color: #1e293b;
          background-color: #ffffff;
          border: 1px solid #cbd5e1;
          border-radius: 0.5rem;
          outline: none;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .form-input-vms:focus {
          border-color: #0F294A;
          box-shadow: 0 0 0 3px rgba(15, 41, 74, 0.12);
        }
      `}</style>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-slate-700 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

// ============================================================================
// MODULE 3: GATE SECURITY SCANNER
// ============================================================================

function GateSecurityScanner({ applications, nonGrataList }) {
  const [query, setQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [scanModalOpen, setScanModalOpen] = useState(false);

  const normalize = (str) =>
    String(str || '')
      .toLowerCase()
      .replace(/\s+/g, '')
      .replace(/-/g, '')
      .trim();

  // Evaluate live verdict against Non Grata first, then Applications
  const verdict = useMemo(() => {
    const q = normalize(activeSearch);
    if (!q) return { type: 'idle' };

    // 1. Check Non Grata registry first (highest security priority)
    const bannedMatch = nonGrataList.find((ban) => {
      const combinedEn = normalize(`${ban.plateLettersEn}${ban.plateNumbers}`);
      const combinedAr = normalize(`${ban.plateLettersAr}${ban.plateNumbers}`);
      return (
        (ban.plateNumbers && normalize(ban.plateNumbers).includes(q)) ||
        (ban.plateLettersEn && normalize(ban.plateLettersEn).includes(q)) ||
        (ban.plateLettersAr && normalize(ban.plateLettersAr).includes(q)) ||
        (combinedEn && combinedEn.includes(q)) ||
        (combinedAr && combinedAr.includes(q)) ||
        (ban.govIdNumber && normalize(ban.govIdNumber).includes(q))
      );
    });

    if (bannedMatch) {
      return { type: 'blacklisted', record: bannedMatch };
    }

    // 2. Search Applications by partial plate (AR/EN/numbers), QR token, or Employee Card Code
    const matchedApp = applications.find((app) => {
      const combinedEn = normalize(`${app.plateLettersEn}${app.plateNumbers}`);
      const combinedAr = normalize(`${app.plateLettersAr}${app.plateNumbers}`);
      return (
        normalize(app.plateNumbers).includes(q) ||
        normalize(app.plateLettersEn).includes(q) ||
        normalize(app.plateLettersAr).includes(q) ||
        combinedEn.includes(q) ||
        combinedAr.includes(q) ||
        normalize(app.qrToken).includes(q) ||
        normalize(app.employeeCardCode).includes(q) ||
        normalize(app.govIdNumber).includes(q)
      );
    });

    if (!matchedApp) {
      return { type: 'not-found' };
    }

    if (matchedApp.status === 'Non Grata') {
      return {
        type: 'blacklisted',
        record: {
          plateLettersEn: matchedApp.plateLettersEn,
          plateLettersAr: matchedApp.plateLettersAr,
          plateNumbers: matchedApp.plateNumbers,
          fullName: matchedApp.fullName,
          organization: matchedApp.organization,
          reason: 'Flagged as Non Grata in Vehicle Management System.'
        }
      };
    }

    if (matchedApp.status === 'Approved') {
      return { type: 'authorized', record: matchedApp };
    }

    return { type: 'pending-or-rejected', record: matchedApp };
  }, [activeSearch, applications, nonGrataList]);

  const triggerQuickSearch = (val) => {
    setQuery(val);
    setActiveSearch(val);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Scanner Search Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Live Gate Verification</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Search by partial plate number, Arabic/English letters, QR token, or Employee Card ID.
            </p>
          </div>
          <button
            onClick={() => setScanModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F294A] hover:bg-[#1B3B66] text-white text-xs font-semibold transition-colors self-start sm:self-auto"
          >
            <QrCode className="w-4 h-4" />
            Scan QR / Employee Card
          </button>
        </div>

        {/* Prominent Search Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setActiveSearch(query);
          }}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveSearch(e.target.value);
              }}
              placeholder="Type e.g. 1234, ABC, أ ب ج, EMP-1007, or scan barcode..."
              className="w-full pl-11 pr-10 py-3.5 rounded-xl border-2 border-slate-200 focus:border-[#0F294A] bg-[#F8FAFC] focus:bg-white text-base font-medium outline-none transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveSearch('');
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-6 py-3.5 rounded-xl bg-[#0F294A] hover:bg-[#1B3B66] text-white text-sm font-semibold transition-colors"
          >
            Verify Entry
          </button>
        </form>

        {/* Quick-Test Sample Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-medium mr-1">Quick Test:</span>
          <button
            onClick={() => triggerQuickSearch('1234')}
            className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-medium transition-colors"
          >
            Test Authorized: 1234
          </button>
          <button
            onClick={() => triggerQuickSearch('9999')}
            className="px-3 py-1 rounded-full bg-rose-100 text-rose-900 border border-rose-300 hover:bg-rose-200 font-medium transition-colors"
          >
            Test Blacklisted: 9999
          </button>
          <button
            onClick={() => triggerQuickSearch('0000')}
            className="px-3 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 font-medium transition-colors"
          >
            Test Unknown: 0000
          </button>
        </div>
      </div>

      {/* ================================================================== */}
      {/* VERDICT CARDS                                                      */}
      {/* ================================================================== */}

      {verdict.type === 'idle' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center text-slate-400">
          <ScanLine className="w-14 h-14 mx-auto mb-3 opacity-30" />
          <p className="text-sm font-medium text-slate-600">
            Ready at Gate — Enter a license plate or scan a QR / Employee Card.
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Matches live against {applications.length} registered vehicles and {nonGrataList.length}{' '}
            Non Grata records.
          </p>
        </div>
      )}

      {/* GREEN AUTHORIZED CARD */}
      {verdict.type === 'authorized' && (
        <div className="bg-white rounded-2xl border-2 border-emerald-500 shadow-md overflow-hidden">
          <div className="bg-emerald-600 text-white px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 shrink-0" />
              <div>
                <h3 className="text-xl font-bold tracking-tight">ENTRY AUTHORIZED</h3>
                <p className="text-xs text-emerald-100">
                  Verified Active Permit — Cleared for Site Access
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-mono font-bold">
              {verdict.record.permitNumber || `APP #${verdict.record.appId}`}
            </span>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-2 space-y-4">
              <div className="inline-flex items-center divide-x divide-slate-300 bg-[#F8FAFC] border-2 border-[#0F294A] rounded-xl overflow-hidden">
                <div className="px-5 py-2.5 font-mono text-2xl font-black tracking-widest text-[#0F294A]">
                  {verdict.record.plateLettersEn} {verdict.record.plateNumbers}
                </div>
                <div className="px-5 py-2.5 text-2xl font-bold text-slate-800" dir="rtl">
                  {verdict.record.plateLettersAr || '—'} {verdict.record.plateNumbers}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                    Driver / Owner
                  </div>
                  <div className="font-bold text-slate-900 mt-0.5">{verdict.record.fullName}</div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                    Organization
                  </div>
                  <div className="font-bold text-slate-900 mt-0.5">
                    {verdict.record.organization}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                    Employee Card #
                  </div>
                  <div className="font-mono font-semibold text-slate-700 mt-0.5">
                    {verdict.record.employeeCardCode}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-400">
                    Vehicle Info
                  </div>
                  <div className="text-xs font-medium text-slate-700 mt-0.5">
                    {verdict.record.registrationInfo || 'Verified on file'}
                  </div>
                </div>
              </div>
            </div>

            {/* Expiry Compliance Status */}
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 space-y-2.5 text-xs">
              <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Document Compliance
              </div>
              <ExpiryLine label="Iqama" date={verdict.record.iqamaExpiry} />
              <ExpiryLine label="Passport" date={verdict.record.passportExpiry} />
              <ExpiryLine label="Insurance" date={verdict.record.insuranceExpiry} />
            </div>
          </div>
        </div>
      )}

      {/* PENDING OR REJECTED STATUS CARD */}
      {verdict.type === 'pending-or-rejected' && (
        <div className="bg-white rounded-2xl border-2 border-amber-500 shadow-md overflow-hidden">
          <div className="bg-amber-500 text-white px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-8 h-8 shrink-0" />
              <div>
                <h3 className="text-xl font-bold tracking-tight">
                  NOT YET AUTHORIZED — {verdict.record.status.toUpperCase()}
                </h3>
                <p className="text-xs text-amber-50">
                  Vehicle is registered (#{verdict.record.appId}) but does not hold active approval.
                </p>
              </div>
            </div>
          </div>
          <div className="p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 text-sm">
              <div className="font-bold text-slate-900">{verdict.record.fullName}</div>
              <div className="text-xs text-slate-600">
                {verdict.record.organization} • Plate:{' '}
                <span className="font-mono font-bold">
                  {verdict.record.plateLettersEn} {verdict.record.plateNumbers}
                </span>
              </div>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusPillClasses(
                verdict.record.status
              )}`}
            >
              {verdict.record.status}
            </span>
          </div>
        </div>
      )}

      {/* RED ACCESS DENIED (NOT FOUND) CARD */}
      {verdict.type === 'not-found' && (
        <div className="bg-white rounded-2xl border-2 border-red-500 shadow-md overflow-hidden">
          <div className="bg-red-600 text-white px-6 py-4 flex items-center gap-3">
            <XCircle className="w-8 h-8 shrink-0" />
            <div>
              <h3 className="text-xl font-bold tracking-tight">
                Car Not Found / لم يتم التعرف على السيارة
              </h3>
              <p className="text-xs text-red-100">
                No matching license plate, QR token, or Employee Card found for &quot;{activeSearch}
                &quot;.
              </p>
            </div>
          </div>
          <div className="p-6">
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm font-semibold">
              Inform driver: If you do not register your vehicle data, you will not be allowed entry
              tomorrow.
            </div>
          </div>
        </div>
      )}

      {/* CRITICAL NON GRATA / BLACKLISTED CARD */}
      {verdict.type === 'blacklisted' && (
        <div className="bg-rose-950 text-white rounded-2xl border-4 border-red-500 shadow-xl overflow-hidden">
          <div className="bg-red-700 px-6 py-4 flex items-center gap-3">
            <ShieldAlert className="w-9 h-9 text-white shrink-0 animate-pulse" />
            <div>
              <div className="text-xs font-extrabold uppercase tracking-widest text-red-200">
                CRITICAL SECURITY ALERT — NON GRATA
              </div>
              <h3 className="text-xl sm:text-2xl font-black tracking-tight">
                IMMEDIATE ENTRY DENIAL — NOTIFY SECURITY SUPERVISOR
              </h3>
            </div>
          </div>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white/10 rounded-xl p-4">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-rose-300 font-semibold">
                  Flagged Plate
                </div>
                <div className="text-lg font-mono font-bold mt-0.5">
                  {verdict.record.plateLettersEn} {verdict.record.plateNumbers}{' '}
                  <span className="font-sans font-normal text-rose-200" dir="rtl">
                    ({verdict.record.plateLettersAr})
                  </span>
                </div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-rose-300 font-semibold">
                  Individual
                </div>
                <div className="text-base font-bold mt-0.5">{verdict.record.fullName}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-rose-300 font-semibold">
                  Gov ID / Org
                </div>
                <div className="text-sm font-mono mt-0.5">
                  {verdict.record.govIdNumber || '—'} • {verdict.record.organization}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-red-900/70 border border-red-400/50 text-sm">
              <span className="font-bold uppercase text-xs tracking-wider text-red-200 block mb-1">
                Ban Reason:
              </span>
              {verdict.record.reason}
            </div>
          </div>
        </div>
      )}

      {/* Simulated QR / Employee Card Scan Modal */}
      {scanModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
          onClick={() => setScanModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0F294A] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-sm">
                <CreditCard className="w-4 h-4 text-blue-300" />
                Simulate QR Pass or Employee Card Scan
              </div>
              <button
                onClick={() => setScanModalOpen(false)}
                className="text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3 max-h-[65vh] overflow-y-auto">
              <p className="text-xs text-slate-500">
                Select any pass below to simulate scanning a driver&apos;s QR code or swiping their
                Employee Card at the gate reader:
              </p>
              {applications.slice(0, 7).map((app) => (
                <button
                  key={app.appId}
                  onClick={() => {
                    triggerQuickSearch(app.employeeCardCode);
                    setScanModalOpen(false);
                  }}
                  className="w-full text-left p-3.5 rounded-xl border border-slate-200 hover:border-[#0F294A] hover:bg-slate-50 transition flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{app.fullName}</div>
                    <div className="text-xs text-slate-500 font-mono mt-0.5">
                      Card: {app.employeeCardCode} • Plate: {app.plateLettersEn} {app.plateNumbers}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${getStatusPillClasses(
                      app.status
                    )}`}
                  >
                    {app.status === 'Pending Security Clearance' ? 'Pending' : app.status}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ExpiryLine({ label, date }) {
  const expired = isDateExpired(date);
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-600">{label}</span>
      <span className={`font-semibold ${expired ? 'text-red-600' : 'text-emerald-700'}`}>
        {date || 'Valid'} {expired ? '(Expired)' : '✓'}
      </span>
    </div>
  );
}

// ============================================================================
// MODULE 4: ADMIN PANEL
// ============================================================================

function AdminPanel({
  applications,
  companies,
  nonGrataList,
  onAddCompany,
  onRemoveCompany,
  onAssignVehicle,
  onExportSuccess
}) {
  const [newCompanyName, setNewCompanyName] = useState('');
  const [assignModalOpen, setAssignModalOpen] = useState(false);

  const stats = useMemo(
    () => ({
      total: applications.length,
      approved: applications.filter((a) => a.status === 'Approved').length,
      pending: applications.filter((a) => a.status === 'Pending Security Clearance').length,
      nonGrata: nonGrataList.length
    }),
    [applications, nonGrataList]
  );

  // Vehicles per organization breakdown
  const orgBreakdown = useMemo(() => {
    const map = {};
    companies.forEach((c) => {
      map[c] = 0;
    });
    applications.forEach((a) => {
      map[a.organization] = (map[a.organization] || 0) + 1;
    });
    const entries = Object.entries(map).sort((a, b) => b[1] - a[1]);
    const maxCount = Math.max(1, ...entries.map(([, v]) => v));
    return entries.map(([org, count]) => ({
      org,
      count,
      pct: Math.round((count / maxCount) * 100)
    }));
  }, [applications, companies]);

  // Unique employees for unlimited vehicle assignment
  const uniqueEmployees = useMemo(() => {
    const seen = new Map();
    applications.forEach((app) => {
      if (!seen.has(app.govIdNumber)) {
        seen.set(app.govIdNumber, app);
      }
    });
    return Array.from(seen.values());
  }, [applications]);

  // Real CSV Export matching all 34 project template columns
  const handleExportCsv = () => {
    const headers = [
      'App ID',
      'Submitted At',
      'Status',
      'Workflow Type',
      'Form Variant',
      'Full Name',
      'Email',
      'Mobile',
      'WhatsApp',
      'Gov ID Type',
      'Gov ID Number',
      "Driver's ID Number",
      'Job/Trade',
      'Employee #',
      'Organization',
      'Subcontractor',
      '3rd-Party Sponsor',
      'Date Joined',
      'Reports To',
      'Iqama Expiry',
      'Passport Expiry',
      'Insurance Expiry',
      'Gender',
      'Nationality',
      'Date of Birth',
      'Passport Number',
      'Language',
      'Safety Induction Date',
      'Sponsor Name',
      'Submitted By',
      'Plate Letters AR',
      'Plate Letters EN',
      'Plate Numbers',
      'Permit Number'
    ];

    const escapeCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

    const rows = applications.map((a) =>
      [
        `#${a.appId}`,
        a.submittedAt,
        a.status,
        a.workflowType,
        a.formVariant,
        a.fullName,
        a.email,
        a.mobile,
        a.whatsapp,
        a.govIdType,
        a.govIdNumber,
        a.driversIdNumber,
        a.jobTrade,
        a.employeeNumber,
        a.organization,
        a.subcontractor,
        a.thirdPartySponsor,
        a.dateJoined,
        a.reportsTo,
        a.iqamaExpiry,
        a.passportExpiry,
        a.insuranceExpiry,
        a.gender,
        a.nationality,
        a.dateOfBirth,
        a.passportNumber,
        a.language,
        a.safetyInductionDate,
        a.sponsorName,
        a.submittedBy,
        a.plateLettersAr,
        a.plateLettersEn,
        a.plateNumbers,
        a.permitNumber
      ]
        .map(escapeCell)
        .join(',')
    );

    // UTF-8 BOM ensures Arabic plate letters render properly in Microsoft Excel
    const csvContent = '\uFEFF' + [headers.map(escapeCell).join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Taawon_P3_VMS_Export_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onExportSuccess();
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Total Vehicles" value={stats.total} accent="border-l-[#0F294A]" />
        <KpiCard label="Approved" value={stats.approved} accent="border-l-emerald-500" />
        <KpiCard label="Pending Clearance" value={stats.pending} accent="border-l-purple-500" />
        <KpiCard label="Non Grata" value={stats.nonGrata} accent="border-l-rose-700" />
      </div>

      {/* Action Bar: Export & Unlimited Vehicle Assignment */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Administrative Operations</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Assign additional vehicles to existing staff or export the full compliance register.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setAssignModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F294A] hover:bg-[#1B3B66] text-white text-xs font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            Assign Additional Vehicle
          </button>
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
          >
            <Download className="w-4 h-4" />
            Export to Excel (.csv)
          </button>
        </div>
      </div>

      {/* Breakdown Chart + Dynamic Companies Management */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Vehicles per Organization Bar Breakdown */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-sm font-bold text-slate-900 mb-4">Vehicles per Organization</h3>
          <div className="space-y-3.5">
            {orgBreakdown.map((item) => (
              <div key={item.org}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700">{item.org}</span>
                  <span className="font-bold text-[#0F294A]">{item.count}</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#0F294A] rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(item.count > 0 ? 8 : 0, item.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Companies Dropdown Manager */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col">
          <h3 className="text-sm font-bold text-slate-900 mb-1">
            Dynamic Organizations Management
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            Changes update the Vehicle Registration Form dropdown immediately.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newCompanyName.trim()) return;
              onAddCompany(newCompanyName);
              setNewCompanyName('');
            }}
            className="flex gap-2 mb-4"
          >
            <input
              type="text"
              value={newCompanyName}
              onChange={(e) => setNewCompanyName(e.target.value)}
              placeholder="Add new organization / contractor..."
              className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#0F294A]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#0F294A] hover:bg-[#1B3B66] text-white text-xs font-semibold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </form>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
            {companies.map((comp) => (
              <div
                key={comp}
                className="px-3.5 py-2.5 flex items-center justify-between text-xs bg-white hover:bg-slate-50"
              >
                <span className="font-medium text-slate-800">{comp}</span>
                <button
                  onClick={() => onRemoveCompany(comp)}
                  className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors"
                  title={`Remove ${comp}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Unlimited Vehicle Assignment Modal */}
      {assignModalOpen && (
        <UnlimitedAssignModal
          employees={uniqueEmployees}
          onClose={() => setAssignModalOpen(false)}
          onAssign={(payload) => {
            onAssignVehicle(payload);
            setAssignModalOpen(false);
          }}
        />
      )}
    </div>
  );
}

function KpiCard({ label, value, accent }) {
  return (
    <div className={`bg-white rounded-xl border border-slate-200 border-l-4 ${accent} shadow-sm p-5`}>
      <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-500">
        {label}
      </div>
      <div className="text-3xl font-extrabold text-slate-900 mt-1">{value}</div>
    </div>
  );
}

function UnlimitedAssignModal({ employees, onClose, onAssign }) {
  const [selectedGovId, setSelectedGovId] = useState(employees[0]?.govIdNumber || '');
  const [plateLettersAr, setPlateLettersAr] = useState('');
  const [plateLettersEn, setPlateLettersEn] = useState('');
  const [plateNumbers, setPlateNumbers] = useState('');
  const [registrationInfo, setRegistrationInfo] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const emp = employees.find((item) => item.govIdNumber === selectedGovId);
    if (!emp || !plateNumbers.trim() || !plateLettersEn.trim()) return;

    onAssign({
      ...emp,
      plateLettersAr: plateLettersAr.trim(),
      plateLettersEn: plateLettersEn.toUpperCase().trim(),
      plateNumbers: plateNumbers.trim(),
      registrationInfo: registrationInfo.trim() || 'Admin-Assigned Secondary Vehicle'
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0F294A] text-white px-5 py-4 flex items-center justify-between">
          <div className="font-bold text-sm">Assign Additional Vehicle (Instant Approval)</div>
          <button onClick={onClose} className="text-slate-300 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <FormField label="Select Existing Employee">
            <select
              value={selectedGovId}
              onChange={(e) => setSelectedGovId(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              {employees.map((emp) => (
                <option key={emp.govIdNumber} value={emp.govIdNumber}>
                  {emp.fullName} — {emp.organization} ({emp.employeeCardCode})
                </option>
              ))}
            </select>
          </FormField>

          <div className="grid grid-cols-3 gap-2.5">
            <FormField label="AR Letters">
              <input
                type="text"
                dir="rtl"
                value={plateLettersAr}
                onChange={(e) => setPlateLettersAr(e.target.value)}
                placeholder="ب س م"
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg text-center font-bold"
              />
            </FormField>
            <FormField label="EN Letters *">
              <input
                type="text"
                required
                maxLength={3}
                value={plateLettersEn}
                onChange={(e) => setPlateLettersEn(e.target.value.toUpperCase())}
                placeholder="BSM"
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg text-center font-mono font-bold uppercase"
              />
            </FormField>
            <FormField label="Numbers *">
              <input
                type="text"
                required
                maxLength={4}
                value={plateNumbers}
                onChange={(e) => setPlateNumbers(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="5050"
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg text-center font-mono font-bold"
              />
            </FormField>
          </div>

          <FormField label="Vehicle Details (Make / Model / Color)">
            <input
              type="text"
              value={registrationInfo}
              onChange={(e) => setRegistrationInfo(e.target.value)}
              placeholder="e.g. Toyota Fortuner 2025 - Grey"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </FormField>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 border border-slate-300 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
            >
              Assign & Approve
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 5: NON GRATA (BLACKLIST)
// ============================================================================

function NonGrataPanel({ nonGrataList, userRole, onAddBan, onLiftBan }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [plateLettersAr, setPlateLettersAr] = useState('');
  const [plateLettersEn, setPlateLettersEn] = useState('');
  const [plateNumbers, setPlateNumbers] = useState('');
  const [govIdNumber, setGovIdNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [reason, setReason] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if ((!plateNumbers.trim() && !govIdNumber.trim()) || !reason.trim()) return;
    onAddBan({
      plateLettersAr,
      plateLettersEn,
      plateNumbers,
      govIdNumber,
      fullName,
      reason
    });
    setPlateLettersAr('');
    setPlateLettersEn('');
    setPlateNumbers('');
    setGovIdNumber('');
    setFullName('');
    setReason('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[17px] font-semibold text-slate-900">
              Flagged Vehicles &amp; Personnel (Non Grata)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Any plate or Gov ID listed here triggers an immediate Critical Blacklist Alert at Gate
              Security.
            </p>
          </div>

          {userRole === 'Administrator' && (
            <button
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add to Non Grata
            </button>
          )}
        </div>

        {/* Inline Add to Non Grata Form */}
        {showAddForm && userRole === 'Administrator' && (
          <form
            onSubmit={handleSubmit}
            className="p-6 bg-rose-50/60 border-b border-rose-200 space-y-4"
          >
            <div className="text-xs font-bold uppercase tracking-wider text-rose-900">
              Flag New Plate or Gov ID
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input
                type="text"
                dir="rtl"
                value={plateLettersAr}
                onChange={(e) => setPlateLettersAr(e.target.value)}
                placeholder="AR Letters (أ ب ج)"
                className="px-3 py-2 text-xs bg-white border border-rose-200 rounded-lg"
              />
              <input
                type="text"
                maxLength={3}
                value={plateLettersEn}
                onChange={(e) => setPlateLettersEn(e.target.value.toUpperCase())}
                placeholder="EN Letters (e.g. XYZ)"
                className="px-3 py-2 text-xs bg-white border border-rose-200 rounded-lg font-mono uppercase"
              />
              <input
                type="text"
                maxLength={4}
                value={plateNumbers}
                onChange={(e) => setPlateNumbers(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="Plate Numbers (e.g. 5544)"
                className="px-3 py-2 text-xs bg-white border border-rose-200 rounded-lg font-mono"
              />
              <input
                type="text"
                value={govIdNumber}
                onChange={(e) => setGovIdNumber(e.target.value)}
                placeholder="Gov ID / Iqama #"
                className="px-3 py-2 text-xs bg-white border border-rose-200 rounded-lg font-mono"
              />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Individual Name (Optional)"
                className="px-3 py-2 text-xs bg-white border border-rose-200 rounded-lg"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Ban Reason (required — displayed to Gate Security on scan)..."
                className="flex-1 px-3 py-2 text-xs bg-white border border-rose-200 rounded-lg"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 bg-white border border-slate-300 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg"
                >
                  Confirm Blacklist
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Blacklist Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 pl-6 pr-3">ID</th>
                <th className="py-3.5 px-3">PLATE / GOV ID</th>
                <th className="py-3.5 px-3">INDIVIDUAL</th>
                <th className="py-3.5 px-3">BAN REASON</th>
                <th className="py-3.5 px-3">DATE FLAGGED</th>
                <th className="py-3.5 pl-3 pr-6">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {nonGrataList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 text-sm">
                    No active Non Grata entries.
                  </td>
                </tr>
              ) : (
                nonGrataList.map((entry) => (
                  <tr key={entry.id} className="hover:bg-rose-50/30 transition-colors">
                    <td className="py-3.5 pl-6 pr-3 font-mono font-bold text-rose-800 text-xs">
                      {entry.id}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <div className="font-mono font-bold text-slate-900 text-xs">
                        {entry.plateLettersEn} {entry.plateNumbers}{' '}
                        {entry.plateLettersAr && (
                          <span className="font-sans text-slate-500 font-normal" dir="rtl">
                            ({entry.plateLettersAr})
                          </span>
                        )}
                      </div>
                      {entry.govIdNumber && (
                        <div className="text-[11px] text-slate-500 font-mono">
                          ID: {entry.govIdNumber}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-3 font-medium text-slate-800 whitespace-nowrap">
                      {entry.fullName}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-slate-600 max-w-md">{entry.reason}</td>
                    <td className="py-3.5 px-3 text-xs text-slate-500 whitespace-nowrap">
                      {entry.dateFlagged}
                    </td>
                    <td className="py-3.5 pl-3 pr-6 whitespace-nowrap">
                      <button
                        onClick={() => onLiftBan(entry.id)}
                        disabled={userRole !== 'Administrator'}
                        className="px-3 py-1.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        Lift Ban
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}