
import React, { useState, useEffect } from 'react';

declare var XLSX: any;

// --- Data Interfaces ---
interface Subject {
  id: string;
  name: string;
  students: number;
  distribution: number;
  booksPerCarton: number;
}

interface SchoolClass {
  id:string;
  name: string;
  subjects: Subject[];
}

interface School {
  id: string;
  name: string;
  classes: SchoolClass[];
}

interface LogEntry {
  id: string;
  date: string;
  data: School[];
}

interface DefaultSubjectValues {
  students: number;
  distribution: number;
  booksPerCarton: number;
}

interface Settings {
  theme: 'light' | 'dark' | 'system';
  fontSize: 'x-small' | 'small' | 'medium' | 'large' | 'x-large';
  defaults: DefaultSubjectValues;
}


// --- Confirmation Modal Component ---
const ConfirmationModal = ({ 
  isOpen, 
  title = 'تأكيد الإجراء',
  message, 
  confirmText = 'تأكيد الحذف',
  confirmButtonClass = 'btn btn-danger',
  onConfirm, 
  onCancel 
}: {
  isOpen: boolean;
  title?: string;
  message: string;
  confirmText?: string;
  confirmButtonClass?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) => {
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
    }
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{title}</h3>
        </div>
        <div className="modal-body">
          <p style={{ whiteSpace: 'pre-line' }}>{message}</p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary-modal" onClick={onCancel}>إلغاء</button>
          <button className={confirmButtonClass} onClick={onConfirm}>{confirmText}</button>
        </div>
      </div>
    </div>
  );
};


// --- Settings Modal Component ---
const SettingsModal = ({ 
    isOpen, 
    onClose, 
    currentSettings, 
    onSave,
    onResetData
}: {
    isOpen: boolean;
    onClose: () => void;
    currentSettings: Settings;
    onSave: (newSettings: Settings) => void;
    onResetData: () => void;
}) => {
    const [localSettings, setLocalSettings] = useState(currentSettings);

    useEffect(() => {
        setLocalSettings(currentSettings);
    }, [currentSettings, isOpen]);

    if (!isOpen) return null;

    const handleSave = () => {
        onSave(localSettings);
        onClose();
    };

    const handleDefaultChange = (field: keyof DefaultSubjectValues, value: string) => {
        const numValue = parseInt(value, 10);
        setLocalSettings(s => ({
            ...s,
            defaults: {
                ...s.defaults,
                [field]: isNaN(numValue) ? 0 : numValue
            }
        }));
    };

    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>الإعدادات والخيارات</h3>
                </div>
                <div className="modal-body">
                    <div className="settings-group">
                        <h4>المظهر (الثيم)</h4>
                        <div className="segmented-control">
                            <button className={localSettings.theme === 'light' ? 'active' : ''} onClick={() => setLocalSettings(s => ({ ...s, theme: 'light' }))}>فاتح</button>
                            <button className={localSettings.theme === 'dark' ? 'active' : ''} onClick={() => setLocalSettings(s => ({ ...s, theme: 'dark' }))}>داكن</button>
                            <button className={localSettings.theme === 'system' ? 'active' : ''} onClick={() => setLocalSettings(s => ({ ...s, theme: 'system' }))}>النظام</button>
                        </div>
                    </div>
                    <div className="settings-group">
                        <h4>حجم الخط</h4>
                        <div className="segmented-control font-size-control">
                            <button className={localSettings.fontSize === 'x-small' ? 'active' : ''} onClick={() => setLocalSettings(s => ({ ...s, fontSize: 'x-small' }))}>صغير جداً</button>
                            <button className={localSettings.fontSize === 'small' ? 'active' : ''} onClick={() => setLocalSettings(s => ({ ...s, fontSize: 'small' }))}>صغير</button>
                            <button className={localSettings.fontSize === 'medium' ? 'active' : ''} onClick={() => setLocalSettings(s => ({ ...s, fontSize: 'medium' }))}>متوسط</button>
                            <button className={localSettings.fontSize === 'large' ? 'active' : ''} onClick={() => setLocalSettings(s => ({ ...s, fontSize: 'large' }))}>كبير</button>
                            <button className={localSettings.fontSize === 'x-large' ? 'active' : ''} onClick={() => setLocalSettings(s => ({ ...s, fontSize: 'x-large' }))}>كبير جداً</button>
                        </div>
                    </div>

                    <div className="settings-group">
                        <h4>القيم الافتراضية للمواد الجديدة</h4>
                        <div className="settings-grid">
                            <div className="form-group">
                                <label>عدد الطلاب</label>
                                <input
                                    type="number"
                                    inputMode="numeric"
                                    className="form-control"
                                    value={localSettings.defaults.students || ''}
                                    onChange={(e) => handleDefaultChange('students', e.target.value)}
                                />
                            </div>
                            <div className="form-group">
                                <label>نسبة التوزيع (%)</label>
                                <input
                                    type="number"
                                    inputMode="numeric"
                                    className="form-control"
                                    value={localSettings.defaults.distribution || ''}
                                    onChange={(e) => handleDefaultChange('distribution', e.target.value)}
                                />
                            </div>
                            <div className="form-group">
                                <label>الكتب بالكرتون</label>
                                <input
                                    type="number"
                                    inputMode="numeric"
                                    className="form-control"
                                    value={localSettings.defaults.booksPerCarton || ''}
                                    onChange={(e) => handleDefaultChange('booksPerCarton', e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="settings-group settings-group-reset">
                        <h4>تحديث وبدء جلسة جديدة</h4>
                        <p className="settings-desc">
                            في حال كنت قد استخدمت التطبيق سابقاً وتريد مسح كافة البيانات المدخلة في المتصفح والبدء من جديد.
                        </p>
                        <button
                            type="button"
                            className="btn btn-reset-action"
                            onClick={onResetData}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                                <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
                            </svg>
                            تحديث وبدء من جديد (مسح البيانات)
                        </button>
                    </div>
                </div>
                <div className="modal-footer">
                    <button className="btn btn-secondary-modal" onClick={onClose}>إلغاء</button>
                    <button className="btn btn-primary" onClick={handleSave}>حفظ الإعدادات</button>
                </div>
            </div>
        </div>
    );
};


// --- Initial State Factory ---
const createNewSubject = (defaults: DefaultSubjectValues): Subject => ({
  id: crypto.randomUUID(),
  name: '',
  students: defaults.students,
  distribution: defaults.distribution,
  booksPerCarton: defaults.booksPerCarton,
});

const createNewClass = (defaults: DefaultSubjectValues): SchoolClass => ({
  id: crypto.randomUUID(),
  name: 'الصف الأول',
  subjects: [createNewSubject(defaults)],
});

const createNewSchool = (defaults: DefaultSubjectValues): School => ({
  id: crypto.randomUUID(),
  name: '',
  classes: [createNewClass(defaults)],
});

// --- Utility Functions for Calculation ---
const formatBooksCount = (count: number): string => {
    if (count === 1) return 'كتاب واحد';
    if (count === 2) return 'كتابين';
    if (count >= 3 && count <= 10) return `${count} كتب`;
    return `${count} كتاب`;
};

const calculateCartonDistribution = (totalBooksNeeded: number, booksPerCarton: number): { quantityLine: string, breakdownLine: string } => {
    if (booksPerCarton <= 0) return { quantityLine: 'عدد الكتب بالكرتون غير صحيح.', breakdownLine: '' };

    const fullCartons = Math.floor(totalBooksNeeded / booksPerCarton);
    const remainingBooks = totalBooksNeeded % booksPerCarton;

    const quarter = Math.round(booksPerCarton * 0.25);
    const half = Math.round(booksPerCarton * 0.50);
    const threeQuarters = Math.round(booksPerCarton * 0.75);
    const full = booksPerCarton;

    const breakdownLine = `ربع=${quarter} | نصف=${half} | ثلاثة أرباع=${threeQuarters}`;

    const marks = [
        { name: '', value: 0 },
        { name: 'ربع', value: quarter },
        { name: 'نصف', value: half },
        { name: 'ثلاثة أرباع', value: threeQuarters },
        { name: 'كرتون', value: full }
    ];

    let closestMark = marks[0];
    let minDiff = Math.abs(remainingBooks - marks[0].value);

    for (const mark of marks) {
        const diff = Math.abs(remainingBooks - mark.value);
        if (diff < minDiff) {
            minDiff = diff;
            closestMark = mark;
        }
    }

    const diffFromMark = remainingBooks - closestMark.value;
    
    let cartonCount = fullCartons;
    if (closestMark.value === full) {
        cartonCount += 1;
    }

    let cartonStr = cartonCount === 1 ? 'كرتون واحد' : cartonCount > 0 ? `${cartonCount} كرتون` : '';

    let fractionStr = '';
    if (closestMark.value === quarter) fractionStr = 'وربع كرتون';
    else if (closestMark.value === half) fractionStr = 'ونصف';
    else if (closestMark.value === threeQuarters) fractionStr = 'وثلاثة أرباع كرتون';

    if (fractionStr && cartonCount === 0) {
        fractionStr = fractionStr.replace('و', '');
        if (fractionStr === 'نصف') fractionStr = 'نصف كرتون';
    } else if (fractionStr && cartonCount > 0 && closestMark.value === half) {
        fractionStr = 'ونصف';
    }

    let baseStr = cartonStr;
    if (fractionStr) {
        baseStr = baseStr ? `${baseStr} ${fractionStr}` : fractionStr;
    }

    let result = '';
    if (diffFromMark === 0) {
        result = baseStr || '0 كتاب';
    } else if (diffFromMark > 0) {
        result = baseStr ? `${baseStr} زائد ${formatBooksCount(Math.abs(diffFromMark))}` : formatBooksCount(Math.abs(diffFromMark));
    } else {
        result = baseStr ? `${baseStr} ناقص ${formatBooksCount(Math.abs(diffFromMark))}` : formatBooksCount(Math.abs(diffFromMark));
    }

    return {
        quantityLine: result,
        breakdownLine: `تفصيل الكرتون: ${breakdownLine}`
    };
};

// --- Pure Calculation Function ---
const calculateClassResult = (schoolClass: SchoolClass, schoolName: string, viewMode: 'summary' | 'detailed' = 'detailed'): React.ReactElement => {
    if (viewMode === 'summary') {
        return (
            <div className="result-summary">
                <h5 className="result-summary-title">ملخص: {schoolName || 'مدرسة بدون اسم'} - {schoolClass.name}</h5>
                <ul className="result-summary-list">
                    {schoolClass.subjects.map(subject => {
                        const subjectIncomplete = !subject.students || subject.students <= 0 || !subject.booksPerCarton || subject.booksPerCarton <= 0 || !subject.distribution || subject.distribution <= 0;
                        if (subjectIncomplete) {
                            return (
                                <li key={subject.id}>
                                    <span className="subject-name">{subject.name || 'مادة بدون اسم'}</span>
                                    <span className="subject-result-incomplete">(بيانات غير مكتملة)</span>
                                </li>
                            );
                        }
                        const totalBooksNeeded = Math.ceil(subject.students * (subject.distribution / 100));
                        const { quantityLine } = calculateCartonDistribution(totalBooksNeeded, subject.booksPerCarton);
                        return (
                             <li key={subject.id}>
                                <span className="subject-name">{subject.name || 'مادة بدون اسم'}:</span>
                                <span className="subject-result">{quantityLine}</span>
                            </li>
                        );
                    })}
                </ul>
            </div>
        );
    }

    // Detailed view
    return (
        <div className="result-detailed">
            <h5 className="result-detailed-title">{schoolName || 'مدرسة بدون اسم'} - {schoolClass.name}</h5>
            {schoolClass.subjects.map((subject, index) => {
                 const isLastSubject = index === schoolClass.subjects.length - 1;
                 const subjectIncomplete = !subject.students || subject.students <= 0 || !subject.booksPerCarton || subject.booksPerCarton <= 0 || !subject.distribution || subject.distribution <= 0;

                 if (subjectIncomplete) {
                     return (
                         <div key={subject.id} className={`result-subject-item ${isLastSubject ? 'is-last' : ''}`}>
                             <p className="subject-name">{subject.name || 'مادة بدون اسم'}</p>
                             <p className="subject-result-incomplete">(بيانات غير مكتملة)</p>
                         </div>
                     );
                 }

                const totalBooksNeeded = Math.ceil(subject.students * (subject.distribution / 100));
                const { quantityLine, breakdownLine } = calculateCartonDistribution(totalBooksNeeded, subject.booksPerCarton);

                return (
                    <div key={subject.id} className={`result-subject-item ${isLastSubject ? 'is-last' : ''}`}>
                        <p className="subject-name">{subject.name || 'مادة بدون اسم'}</p>
                        <div className="result-details">
                            <p><strong>الحساب لـ:</strong> <span>{totalBooksNeeded} كتاب (بنسبة {subject.distribution}%)</span></p>
                            <p><strong>الكمية:</strong> <span>{quantityLine}</span></p>
                            <p className="breakdown-line"><strong>{breakdownLine.split(':')[0]}:</strong> <span>{breakdownLine.split(':')[1].trim()}</span></p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};


// --- Main Application Component ---
const App = () => {
  const defaultSettings: Settings = { 
    theme: 'system', 
    fontSize: 'medium',
    defaults: {
        students: 0,
        distribution: 100,
        booksPerCarton: 0
    }
  };

  const [settings, setSettings] = useState<Settings>(() => {
    const savedSettings = localStorage.getItem('appSettings');
    if (savedSettings) {
        try {
            const parsed = JSON.parse(savedSettings);
            return {
                ...defaultSettings,
                ...parsed,
                defaults: parsed.defaults || defaultSettings.defaults
            };
        } catch (e) {
            return defaultSettings;
        }
    }
    return defaultSettings;
  });

  const [schools, setSchools] = useState<School[]>(() => {
    const savedData = localStorage.getItem('schoolData');
    if (savedData) {
        try {
            const parsedData = JSON.parse(savedData);
            if (Array.isArray(parsedData) && parsedData.length > 0) {
                 return parsedData;
            }
        } catch (error) {
            console.error("Failed to parse school data from localStorage", error);
        }
    }
    return [createNewSchool(settings.defaults)];
  });
  
  const [log, setLog] = useState<LogEntry[]>(() => {
    const savedLog = localStorage.getItem('schoolLog');
    if (savedLog) {
        try {
            return JSON.parse(savedLog);
        } catch (error) {
            console.error("Failed to parse log data from localStorage", error);
            return [];
        }
    }
    return [];
  });
  
  const [activeTab, setActiveTab] = useState<'main' | 'log'>('main');
  const [justAddedClass, setJustAddedClass] = useState(false);
  
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    title?: string;
    message: string;
    confirmText?: string;
    confirmButtonClass?: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: 'تأكيد الإجراء',
    message: '',
    confirmText: 'تأكيد الحذف',
    confirmButtonClass: 'btn btn-danger',
    onConfirm: () => {},
  });

  const [classViewModes, setClassViewModes] = useState<{ [key: string]: 'summary' | 'detailed' }>({});
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // --- Show Temporary Toast ---
  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // --- Save to Local Storage ---
  useEffect(() => {
    localStorage.setItem('schoolData', JSON.stringify(schools));
  }, [schools]);

  useEffect(() => {
    localStorage.setItem('schoolLog', JSON.stringify(log));
  }, [log]);

  // --- Apply & Save Settings ---
  useEffect(() => {
      localStorage.setItem('appSettings', JSON.stringify(settings));

      document.documentElement.setAttribute('data-font-size', settings.fontSize);

      const applyTheme = () => {
        let effectiveTheme = settings.theme;
        if (settings.theme === 'system') {
          effectiveTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        document.documentElement.setAttribute('data-theme', effectiveTheme);
      };

      applyTheme();
      
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      mediaQuery.addEventListener('change', applyTheme);
      return () => mediaQuery.removeEventListener('change', applyTheme);
  }, [settings]);


  // --- Modal Control ---
  const closeConfirmationModal = () => {
    setModalState({ isOpen: false, message: '', onConfirm: () => {} });
  };

  // --- State Updaters ---
  const updateSchool = (schoolId: string, updatedSchool: Partial<School>) => {
    setSchools(schools.map(s => s.id === schoolId ? { ...s, ...updatedSchool } : s));
  };

  const updateClass = (schoolId: string, classId: string, updatedClass: Partial<SchoolClass>) => {
    const school = schools.find(s => s.id === schoolId);
    if (school) {
      const newClasses = school.classes.map(c => c.id === classId ? { ...c, ...updatedClass } : c);
      updateSchool(schoolId, { classes: newClasses });
    }
  };

  const updateSubject = (schoolId: string, classId: string, subjectId: string, updatedSubject: Partial<Subject>) => {
      const school = schools.find(s => s.id === schoolId);
      if (school) {
          const schoolClass = school.classes.find(c => c.id === classId);
          if (schoolClass) {
              const newSubjects = schoolClass.subjects.map(sub => sub.id === subjectId ? { ...sub, ...updatedSubject } : sub);
              updateClass(schoolId, classId, { subjects: newSubjects });
          }
      }
  };

  // --- Handlers ---
  const handleAddSchool = () => {
    // مدرسة جديدة: المربعات فارغة عدا نسبة التوزيع
    const defaults = { students: 0, distribution: settings.defaults.distribution, booksPerCarton: 0 };
    setSchools([...schools, createNewSchool(defaults)]);
  };

  const handleRemoveSchool = (schoolId: string) => {
    setModalState({
      isOpen: true,
      title: 'تأكيد حذف المدرسة',
      message: 'هل أنت متأكد من حذف هذه المدرسة وكل ما فيها من بيانات؟ لا يمكن التراجع عن هذا الإجراء.',
      confirmText: 'تأكيد الحذف',
      confirmButtonClass: 'btn btn-danger',
      onConfirm: () => {
        setSchools(prevSchools => prevSchools.filter(s => s.id !== schoolId));
        closeConfirmationModal();
      },
    });
  };

  const handleAddClass = (schoolId: string) => {
    const school = schools.find(s => s.id === schoolId);
    if (school) {
      // صف جديد: اسم المدرسة نفسه، عدد الطلاب والكتب فارغ عدا نسبة التوزيع
      const defaults = { students: 0, distribution: settings.defaults.distribution, booksPerCarton: 0 };
      const newClass = { ...createNewClass(defaults), name: `الصف ${school.classes.length + 1}` };
      updateSchool(schoolId, { classes: [...school.classes, newClass] });
    }
  };
  
  const handleAddClassToLastSchool = () => {
    if (schools.length > 0) {
      handleAddClass(schools[schools.length - 1].id);
      setJustAddedClass(true);
      setTimeout(() => setJustAddedClass(false), 1500);
    }
  };

  const handleRemoveClass = (schoolId: string, classId: string) => {
    setModalState({
      isOpen: true,
      title: 'تأكيد حذف الصف',
      message: 'هل أنت متأكد من حذف هذا الصف وكل مواده؟ لا يمكن التراجع عن هذا الإجراء.',
      confirmText: 'تأكيد الحذف',
      confirmButtonClass: 'btn btn-danger',
      onConfirm: () => {
        const school = schools.find(s => s.id === schoolId);
        if (school) {
          updateSchool(schoolId, { classes: school.classes.filter(c => c.id !== classId) });
        }
        closeConfirmationModal();
      },
    });
  };

  const handleAddSubject = (schoolId: string, classId: string) => {
    const school = schools.find(s => s.id === schoolId);
    if (school) {
        const schoolClass = school.classes.find(c => c.id === classId);
        if (schoolClass) {
            // مادة جديدة: عدد الطلاب ونسبة التوزيع تبقى نفسها من آخر مادة، وبيانات الكتب تفرغ
            const lastSubject = schoolClass.subjects[schoolClass.subjects.length - 1];
            const prevStudents = lastSubject ? lastSubject.students : 0;
            const prevDistribution = lastSubject ? lastSubject.distribution : settings.defaults.distribution;
            
            const newSubject = createNewSubject({
              students: prevStudents,
              distribution: prevDistribution,
              booksPerCarton: 0
            });
            updateClass(schoolId, classId, { subjects: [...schoolClass.subjects, newSubject] });
        }
    }
  };

  const handleRemoveSubject = (schoolId: string, classId: string, subjectId: string) => {
    setModalState({
      isOpen: true,
      message: 'هل أنت متأكد من حذف هذه المادة؟',
      onConfirm: () => {
        const school = schools.find(s => s.id === schoolId);
        if (school) {
            const schoolClass = school.classes.find(c => c.id === classId);
            if (schoolClass) {
                updateClass(schoolId, classId, { subjects: schoolClass.subjects.filter(sub => sub.id !== subjectId) });
            }
        }
        closeConfirmationModal();
      },
    });
  };
  
  const handleToggleClassViewMode = (classId: string) => {
    setClassViewModes(prev => ({
        ...prev,
        [classId]: prev[classId] === 'summary' ? 'detailed' : 'summary'
    }));
  };

  const exportToExcel = (dataToExport: School[] = schools, date?: string) => {
    const headers = [
        "المدرسة", "الصف", "المادة", "عدد الطلاب", "نسبة التوزيع", "الكتب بالكرتون", "إجمالي الكتب", "الكمية المطلوبة"
    ];

    const dataRows = dataToExport.flatMap(school =>
        school.classes.flatMap(cls =>
            cls.subjects
                .filter(sub => sub.students && sub.students > 0 && sub.distribution && sub.booksPerCarton)
                .map(sub => {
                    const totalBooksNeeded = Math.ceil(sub.students * (sub.distribution / 100));
                    let cartonText = '0';
                    if (sub.booksPerCarton > 0) {
                        const { quantityLine } = calculateCartonDistribution(totalBooksNeeded, sub.booksPerCarton);
                        cartonText = quantityLine;
                    }
                    return [
                        school.name || 'مدرسة بدون اسم',
                        cls.name,
                        sub.name || 'مادة بدون اسم',
                        sub.students,
                        sub.distribution,
                        sub.booksPerCarton,
                        totalBooksNeeded,
                        cartonText
                    ];
                })
        )
    );

    const worksheetData = [headers, ...dataRows];
    const ws = XLSX.utils.aoa_to_sheet(worksheetData);
    
    ws['!cols'] = [
        { wch: 25 }, // المدرسة
        { wch: 15 }, // الصف
        { wch: 25 }, // المادة
        { wch: 10 }, // عدد الطلاب
        { wch: 12 }, // نسبة التوزيع
        { wch: 12 }, // الكتب بالكرتون
        { wch: 12 }, // إجمالي الكتب
        { wch: 25 }, // الكمية المطلوبة
    ];
    ws['!rows'] = [{ hpt: 20 }];
    
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "بيانات الكتب");

    const fileName = date 
      ? `بيانات_الكتب_${new Date(date).toLocaleDateString('ar-EG-u-nu-latn').replace(/\//g, '-')}.xlsx`
      : "بيانات_الكتب_الحالية.xlsx";

    XLSX.writeFile(wb, fileName);
  };

  const exportToWord = (dataToExport: School[] = schools, date?: string) => {
    const title = "تقرير توزيع الكتب المدرسية";
    let content = `
    <html xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
    <head>
    <meta http-equiv=Content-Type content="text/html; charset=utf-8">
    <title>${title}</title>
    <style>
        @page Section1 {
            size:8.5in 11.0in;
            margin:1.0in 1.0in 1.0in 1.0in;
        }
        div.Section1 { page:Section1; }
        body { font-family: 'Arial', sans-serif; direction: rtl; text-align: right; }
        h1 { font-size: 20pt; color: #2F5496; border-bottom: 2px solid #BFBFBF; padding-bottom: 8px; margin-bottom: 16px; }
        h2 { font-size: 16pt; color: #4472C4; border-bottom: 1px solid #D9D9D9; padding-bottom: 4px; margin-top: 24px; margin-bottom: 12px; }
        h3.date-header { font-size: 12pt; color: #595959; font-weight: normal; margin-bottom: 24px; }
        div.subject-report { margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px dotted #D9D9D9; }
        div.subject-report:last-child { border-bottom: none; }
        p { margin: 4px 0; font-size: 11pt; }
        p.subject-name { font-weight: bold; font-size: 12pt; }
    </style>
    </head>
    <body>
        <div class=Section1>
        <h1>${title}</h1>
    `;

    if (date) {
        content += `<h3 class="date-header">تاريخ العملية: ${new Date(date).toLocaleString('ar-EG')}</h3>`;
    }

    dataToExport.forEach(school => {
        content += `<h1>${school.name || 'مدرسة بدون اسم'}</h1>`;
        school.classes.forEach(cls => {
            content += `<h2>${cls.name}</h2>`;
            
            cls.subjects.forEach(subject => {
                content += '<div class="subject-report">';
                if (!subject.students || subject.students <= 0 || !subject.booksPerCarton || subject.booksPerCarton <= 0 || !subject.distribution || subject.distribution <= 0) {
                    content += `<p class="subject-name">${subject.name || 'مادة بدون اسم'}</p><p>(بيانات غير مكتملة)</p>`;
                } else {
                    const totalBooksNeeded = Math.ceil(subject.students * (subject.distribution / 100));
                    const booksPerCarton = subject.booksPerCarton;
                    
                    const { quantityLine, breakdownLine } = calculateCartonDistribution(totalBooksNeeded, booksPerCarton);

                    content += `
                        <p class="subject-name">${subject.name || 'مادة بدون اسم'}</p>
                        <p><strong>الحساب لـ:</strong> ${totalBooksNeeded} كتاب (بنسبة ${subject.distribution}%)</p>
                        <p><strong>الكمية:</strong> ${quantityLine}</p>
                        <p><strong>${breakdownLine.split(':')[0]}:</strong> ${breakdownLine.split(':')[1].trim()}</p>
                    `;
                }
                content += '</div>';
            });
        });
    });

    content += '</div></body></html>';
    
    const blob = new Blob(['\ufeff', content], { type: 'application/vnd.ms-word;charset=utf-8' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    const fileName = date 
      ? `تقرير_الكتب_${new Date(date).toLocaleDateString('ar-EG-u-nu-latn').replace(/\//g, '-')}.doc`
      : "تقرير_الكتب_الحالي.doc";
    link.download = fileName;
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleArchive = () => {
      const newLogEntry: LogEntry = {
          id: crypto.randomUUID(),
          date: new Date().toISOString(),
          data: JSON.parse(JSON.stringify(schools))
      };
      setLog(prevLog => [newLogEntry, ...prevLog]);
      setActiveTab('log');
      showToast('تم حفظ العملية الحالية وأرشفتها بنجاح في السجل.');
  };
  
  const handleDeleteLogEntry = (id: string) => {
    setModalState({
      isOpen: true,
      title: 'تأكيد حذف السجل',
      message: 'هل أنت متأكد من حذف هذا السجل المؤرشف؟ لا يمكن التراجع عن هذا الإجراء.',
      confirmText: 'تأكيد الحذف',
      confirmButtonClass: 'btn btn-danger',
      onConfirm: () => {
        setLog(prevLog => prevLog.filter(entry => entry.id !== id));
        closeConfirmationModal();
        showToast('تم حذف السجل المحدد.');
      },
    });
  };
  
  const handleClearLog = () => {
    setModalState({
      isOpen: true,
      title: 'تأكيد مسح السجل بالكامل',
      message: 'هل أنت متأكد من مسح جميع العمليات المؤرشفة في السجل؟ لا يمكن التراجع عن هذا الإجراء.',
      confirmText: 'نعم، مسح السجل',
      confirmButtonClass: 'btn btn-danger',
      onConfirm: () => {
        setLog([]);
        closeConfirmationModal();
        showToast('تم مسح سجل العمليات المؤرشفة بالكامل.');
      },
    });
  };

  const handleResetAppData = () => {
    setIsSettingsModalOpen(false);
    setModalState({
      isOpen: true,
      title: 'تنبيه: تحديث وبدء جلسة جديدة',
      message: `⚠️ تنبيه هام:
سيتم مسح جميع بيانات المدارس والمواد المدخلة حالياً والبدء من جديد تماماً.

إذا كانت لديك أي بيانات هامة لم تقم بحفظها، يرجى إلغاء هذا الإجراء وتصدير البيانات أولاً (إلى Excel أو Word أو حفظها عبر زر "أرشفة العملية الحالية").

هل أنت متأكد من رغبتك في مسح البيانات والبدء من جديد الآن؟`,
      confirmText: 'نعم، مسح البيانات والبدء من جديد',
      confirmButtonClass: 'btn btn-danger',
      onConfirm: () => {
        localStorage.removeItem('schoolData');
        setSchools([createNewSchool(settings.defaults)]);
        setClassViewModes({});
        setActiveTab('main');
        closeConfirmationModal();
        showToast('تمت إعادة تعيين البرنامج بنجاح وبدء جلسة جديدة فارغة.');
      },
    });
  };

  return (
    <div className="app-root">
      {toastMessage && (
        <div className="toast-notification" role="status" aria-live="polite">
          <span>{toastMessage}</span>
          <button className="toast-close-btn" onClick={() => setToastMessage(null)}>&times;</button>
        </div>
      )}

      <ConfirmationModal
        isOpen={modalState.isOpen}
        title={modalState.title}
        message={modalState.message}
        confirmText={modalState.confirmText}
        confirmButtonClass={modalState.confirmButtonClass}
        onConfirm={modalState.onConfirm}
        onCancel={closeConfirmationModal}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        currentSettings={settings}
        onSave={(newSettings) => {
          setSettings(newSettings);
          showToast('تم حفظ الإعدادات بنجاح.');
        }}
        onResetData={handleResetAppData}
      />

      <header className="header">
        <h1>برنامج تسهيل عمليات صرف الكتب المدرسية</h1>
      </header>

      <div className="tabs-container">
        <button className="settings-btn" onClick={() => setIsSettingsModalOpen(true)} aria-label="الإعدادات">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
                <path d="M19.43 12.98c.04-.32.07-.64.07-.98s-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46c-.12-.22-.39-.3-.61-.22l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65C14.46 2.18 14.25 2 14 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1c-.23-.09-.49 0-.61.22l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.04.32-.07.65-.07.98s.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.12.22.39.3.61.22l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.23.09.49 0 .61.22l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zM12 15.5c-1.93 0-3.5-1.57-3.5-3.5s1.57-3.5 3.5-3.5 3.5 1.57 3.5 3.5-1.57 3.5-3.5 3.5z"/>
            </svg>
        </button>
        <div className="tabs">
          <button className={`tab-btn ${activeTab === 'main' ? 'active' : ''}`} onClick={() => setActiveTab('main')}>
            الرئيسية
          </button>
          <button className={`tab-btn ${activeTab === 'log' ? 'active' : ''}`} onClick={() => setActiveTab('log')}>
            السجل {log.length > 0 && `(${log.length})`}
          </button>
        </div>
      </div>
      
      {activeTab === 'main' && (
        <div id="main-content">
          {schools.map((school) => (
            <div key={school.id} className="school-card">
              <div className="card-header">
                <div className="form-group">
                    <input 
                        type="text" 
                        id={`schoolName-${school.id}`} 
                        className="form-control" 
                        placeholder="أدخل اسم المدرسة" 
                        value={school.name}
                        onChange={(e) => updateSchool(school.id, { name: e.target.value })}
                    />
                </div>
                {schools.length > 1 && <button className="remove-btn" onClick={() => handleRemoveSchool(school.id)}>&times;</button>}
              </div>

              {school.classes.map((schoolClass) => (
                <div key={schoolClass.id} className="class-card">
                   <div className="card-header">
                    <div className="form-group">
                      <select 
                        id={`className-${schoolClass.id}`} 
                        className="form-control"
                        value={schoolClass.name}
                        onChange={(e) => updateClass(school.id, schoolClass.id, { name: e.target.value })}
                      >
                        {[...Array(12).keys()].map(i => <option key={i} value={`الصف ${i+1}`}>الصف {i+1}</option>)}
                      </select>
                    </div>
                     {school.classes.length > 1 && <button className="remove-btn" onClick={() => handleRemoveClass(school.id, schoolClass.id)}>&times;</button>}
                  </div>
                  
                  {schoolClass.subjects.map(subject => (
                    <div key={subject.id} className="subject-grid">
                        <input 
                            type="text" 
                            className="form-control" 
                            placeholder="اسم المادة" 
                            value={subject.name}
                            onChange={(e) => updateSubject(school.id, schoolClass.id, subject.id, { name: e.target.value })}
                        />
                        <input 
                            type="number" 
                            className="form-control" 
                            placeholder="عدد الطلاب"
                            inputMode="numeric"
                            value={subject.students || ''}
                            onChange={(e) => updateSubject(school.id, schoolClass.id, subject.id, { students: parseInt(e.target.value) || 0 })}
                        />
                        <div className="input-with-symbol">
                            <input 
                                type="number" 
                                className="form-control" 
                                placeholder="نسبة التوزيع"
                                inputMode="numeric"
                                value={subject.distribution || ''}
                                onChange={(e) => updateSubject(school.id, schoolClass.id, subject.id, { distribution: parseInt(e.target.value) || 0 })}
                            />
                            <span className="input-symbol">%</span>
                        </div>
                        <input 
                            type="number" 
                            className="form-control" 
                            placeholder="الكتب بالكرتون"
                            inputMode="numeric"
                            value={subject.booksPerCarton || ''}
                            onChange={(e) => updateSubject(school.id, schoolClass.id, subject.id, { booksPerCarton: parseInt(e.target.value) || 0 })}
                        />
                      {schoolClass.subjects.length > 1 && <button className="remove-btn" onClick={() => handleRemoveSubject(school.id, schoolClass.id, subject.id)}>&times;</button>}
                    </div>
                  ))}
                  
                  <div className="inline-actions">
                    <button className="btn btn-secondary add-subject-btn" onClick={() => handleAddSubject(school.id, schoolClass.id)}>+ إضافة مادة جديدة</button>
                    <button className="btn btn-secondary add-class-btn" onClick={() => handleAddClass(school.id)}>+ إضافة صف جديد</button>
                    <button className="btn btn-primary add-school-btn" onClick={handleAddSchool}>+ إضافة مدرسة جديدة</button>
                  </div>
                  
                  <div className="result-header">
                      <h4>النتائج</h4>
                      <div className="toggle-switch">
                          <span className="toggle-label-text">عرض موجز</span>
                          <input
                              type="checkbox"
                              id={`toggle-${schoolClass.id}`}
                              className="toggle-switch-checkbox"
                              checked={classViewModes[schoolClass.id] === 'summary'}
                              onChange={() => handleToggleClassViewMode(schoolClass.id)}
                          />
                          <label htmlFor={`toggle-${schoolClass.id}`} className="toggle-switch-label">
                              <span className="toggle-switch-inner" />
                              <span className="toggle-switch-switch" />
                          </label>
                      </div>
                  </div>
                  <div className="result-box">{calculateClassResult(schoolClass, school.name, classViewModes[schoolClass.id] || 'detailed')}</div>
                </div>
              ))}
            </div>
          ))}
          
          <div className="bottom-actions">
              <button className="btn btn-success" onClick={handleArchive}>أرشفة العملية الحالية</button>
              <button className="btn btn-export" onClick={() => exportToExcel()}>تصدير إلى Excel</button>
              <button className="btn btn-word" onClick={() => exportToWord()}>تصدير إلى Word</button>
          </div>
        </div>
      )}

      {activeTab === 'log' && (
        <div id="log-content">
          <h2>سجل العمليات المؤرشفة</h2>
          {log.length > 0 ? (
            <>
              <div className="log-list">
                {log.map(entry => (
                  <div key={entry.id} className="log-entry">
                    <div className="log-info">
                      <strong>تاريخ العملية:</strong>
                      <span>{new Date(entry.date).toLocaleString('ar-EG')}</span>
                    </div>
                    <div className="log-actions">
                      <button className="btn btn-export" onClick={() => exportToExcel(entry.data, entry.date)}>تصدير Excel</button>
                      <button className="btn btn-word" onClick={() => exportToWord(entry.data, entry.date)}>تصدير Word</button>
                      <button className="btn btn-danger" onClick={() => handleDeleteLogEntry(entry.id)}>حذف</button>
                    </div>
                  </div>
                ))}
              </div>
              <button className="btn btn-danger btn-block" onClick={handleClearLog}>مسح السجل بالكامل</button>
            </>
          ) : (
            <p className="empty-log-message">لا توجد عمليات مؤرشفة في السجل حتى الآن.</p>
          )}
        </div>
      )}
      <footer className="footer">
        <p>تم الإنشاء والتطوير بواسطة حارث الغنبوصي</p>
        <div className="contact-info">
          <a href="mailto:harith.qanbosi@gmail.com" aria-label="Email" title="تواصل عبر البريد الإلكتروني">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
              <path d="M22 6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6zm-2 0l-8 5-8-5h16zm0 12H4V8l8 5 8-5v10z"/>
            </svg>
          </a>
          <a href="https://wa.me/96894773327" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" title="تواصل عبر واتساب">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
              <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zM12.04 20.1c-1.55 0-3.05-.44-4.35-1.28l-.31-.18-3.24.85.87-3.17-.2-.33c-.93-1.45-1.42-3.17-1.42-4.98 0-4.54 3.68-8.22 8.22-8.22 4.54 0 8.22 3.68 8.22 8.22 0 4.54-3.68 8.22-8.22 8.22zm4.52-6.14c-.25-.12-1.47-.72-1.7-.82s-.39-.12-.56.12c-.17.25-.64.82-.79.98-.15.17-.29.19-.54.06-.25-.12-1.06-.39-2.02-1.25-.75-.67-1.25-1.5-1.4-1.75-.15-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.41.08-.17.04-.31-.02-.43s-.56-1.34-.76-1.84c-.2-.48-.41-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07s.88 2.4 1 2.56c.12.17 1.75 2.67 4.23 3.74 2.48 1.07 2.48.72 2.92.69.44-.02 1.47-.6 1.68-1.18.21-.58.21-1.07.15-1.18-.07-.12-.25-.19-.5-.31z"/>
            </svg>
          </a>
        </div>
      </footer>
    </div>
  );
};

export default App;
