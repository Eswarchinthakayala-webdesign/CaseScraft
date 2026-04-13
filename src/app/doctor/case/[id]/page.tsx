'use client';

import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  Mic, Square, Save, ArrowLeft, CheckCircle2, Loader2, 
  RefreshCw, Activity, Layers, ActivitySquare, ChevronRight, ChevronLeft,
  Stethoscope, Scissors, Ruler, ClipboardList, Thermometer
} from 'lucide-react';
import { useSpeechRecognition } from '@/components/speech/useSpeechRecognition';
import { LabeledTextField, LabeledTextEditor, YesNoRow } from '@/components/forms/FormFields';
import { ArchView, Tooth, ToothCondition } from '@/components/forms/ArchView';
import { apiClient } from '@/lib/api';

const PAGES = [
  { id: 'case_history', title: 'Case History', icon: <Stethoscope size={18} /> },
  { id: 'dental_status', title: 'Dental Status', icon: <Activity size={18} /> },
  { id: 'surgical', title: 'Surgical', icon: <Scissors size={18} /> },
  { id: 'pdi', title: 'PDI / Missing Teeth', icon: <Layers size={18} /> },
  { id: 'ortho', title: 'Ortho Assessment', icon: <Ruler size={18} /> },
  { id: 'perio', title: 'Periodontal', icon: <ClipboardList size={18} /> },
  { id: 'soft_tissue', title: 'Soft Tissue', icon: <Thermometer size={18} /> },
];

const INITIAL_UPPER_TEETH: Tooth[] = [
  "18","17","16","15","14","13","12","11",
  "21","22","23","24","25","26","27","28"
].map(n => ({ number: n, condition: 'normal' }));

const INITIAL_LOWER_TEETH: Tooth[] = [
  "48","47","46","45","44","43","42","41",
  "31","32","33","34","35","36","37","38"
].map(n => ({ number: n, condition: 'normal' }));

export default function SpeechCaseFlow() {
  const navigate = useNavigate();
  const params = useParams();
  const caseId = params.id as string;
  
  const { isRecording, transcript, setTranscript, error: speechErr, start, stop } = useSpeechRecognition();
  
  const [currentPageIdx, setCurrentPageIdx] = useState(0);
  const [isParsing, setIsParsing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  
  const [upperTeeth, setUpperTeeth] = useState<Tooth[]>(INITIAL_UPPER_TEETH);
  const [lowerTeeth, setLowerTeeth] = useState<Tooth[]>(INITIAL_LOWER_TEETH);

  // Form State (60+ fields)
  const [form, setForm] = useState({
    chief_complaint: '',
    presenting_illness: '',
    past_medical_history: '',
    medication: '',
    diet: 'veg',
    smoking: '',
    pan_chewing: '',
    gutkha: '',
    thumb_chewing: '',
    tongue_thrusting: '',
    nail_biting: '',
    lip_biting: '',
    mouth_breathing: '',
    treatment_suggestions: '',
    treatment_notes: '',
    surgical_contraindications: '',
    teeth_indicated_for_extraction: '',
    impacted_teeth_war: '',
    need_for_orthognathic_surgery: '',
    type_of_orthognathic_corrections: '',
    growth_or_swelling_present: '',
    page3_treatment_suggestions: '',
    page3_notes: '',
    missing_teeth: '',
    edentulousness: '',
    acp_pdi_classification: '',
    abutment_adjunct_therapy: '',
    abutment_inadequate_tooth_structure: '',
    occlusal_evaluation: '',
    class_iv_variant: '',
    sieberts_classification: '',
    full_mouth_rehab_required: '',
    head_shape: '',
    face_shape: '',
    arch_shape: '',
    palatal_vault: '',
    dental_malocclusion: '',
    skeletal_malocclusion: '',
    chin_prominence: '',
    nasolabial_angle: '',
    lip_examination: '',
    maxilla_features: '',
    mandible_features: '',
    interarch_relation: '',
    individual_tooth_variations: '',
    perio_notes: '',
    facial_form: '',
    profile_form: '',
    salivary_gland: '',
    tm_joint: '',
    cervical_lymph_nodes: '',
    others: '',
    lip: '',
    gingiva: '',
    alveolar_mucosa: '',
    labial_buccal_mucosa: '',
    tongue: '',
    floor_of_mouth: '',
    palate: '',
    oro_pharynx: '',
    labial_frenum_upper: '',
    labial_frenum_lower: '',
    buccal_frenum_upper_left: '',
    buccal_frenum_upper_right: '',
    buccal_frenum_lower_left: '',
    buccal_frenum_lower_right: '',
    lingual_frenum: '',
  });

  const updateField = (key: keyof typeof form, value: string) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const onToothClick = (arch: 'upper' | 'lower', index: number) => {
    const conditions: ToothCondition[] = ['normal', 'caries', 'missing', 'extraction', 'restoration'];
    if (arch === 'upper') {
      const newTeeth = [...upperTeeth];
      const currentIdx = conditions.indexOf(newTeeth[index].condition);
      newTeeth[index].condition = conditions[(currentIdx + 1) % conditions.length];
      setUpperTeeth(newTeeth);
    } else {
      const newTeeth = [...lowerTeeth];
      const currentIdx = conditions.indexOf(newTeeth[index].condition);
      newTeeth[index].condition = conditions[(currentIdx + 1) % conditions.length];
      setLowerTeeth(newTeeth);
    }
  };

  useEffect(() => {
    const fetchForm = async () => {
      if (!caseId) return;
      try {
        const res = await apiClient.get(`/cases/form/${caseId}`);
        if (res.data.status === 'success' && res.data.form) {
          const cleanForm: any = {};
          for (const key in res.data.form) {
            if (res.data.form[key] !== null && res.data.form[key] !== undefined) {
              cleanForm[key] = res.data.form[key];
            }
          }
          setForm(prev => ({ ...prev, ...cleanForm }));

          // Parse tooth variations if they exist
          if (cleanForm.individual_tooth_variations) {
            try {
              const toothData = JSON.parse(cleanForm.individual_tooth_variations);
              if (toothData.upper) setUpperTeeth(toothData.upper);
              if (toothData.lower) setLowerTeeth(toothData.lower);
            } catch (e) {
              console.warn('Failed to parse tooth variations JSON');
            }
          }
        }
      } catch (e) {
        console.error('Error fetching case form:', e);
      }
    };
    fetchForm();
  }, [caseId]);

  const saveFormToServer = async (isFinal: boolean) => {
    setIsSaving(true);
    setSaveMessage(`Saving ${isFinal ? 'final case' : 'draft'}...`);
    
    // Prepare tooth data as JSON string
    const toothVariations = JSON.stringify({ upper: upperTeeth, lower: lowerTeeth });

    try {
      const res = await apiClient.post('/cases/save-form', {
        case_id: caseId,
        is_final_submit: isFinal,
        ...form,
        individual_tooth_variations: toothVariations
      });
      if (res.data.status === 'success') {
        setSaveMessage(isFinal ? 'Case submitted successfully!' : 'Draft saved successfully!');
      } else {
        setSaveMessage('Failed to save.');
      }
      setTimeout(() => setSaveMessage(''), 3000);
      if (isFinal) {
        setTimeout(() => navigate('/doctor/dashboard'), 2000);
      }
    } catch (e) {
      setSaveMessage('Failed to save (Network error).');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSpeechToggle = async () => {
    if (isRecording) {
      stop();
      if (transcript.trim().length > 0) {
        processSpeech(transcript);
      }
    } else {
      start();
    }
  };

  const processSpeech = async (text: string) => {
    setIsParsing(true);
    try {
      const res = await apiClient.post('/speech/parse', { transcript: text });
      if (res.data) {
        const newFields: any = {};
        for (const [key, value] of Object.entries(res.data)) {
          if (value !== null && value !== undefined && value !== "") {
            newFields[key] = value;
          }
        }
        setForm(prev => ({ ...prev, ...newFields }));
      }
    } catch (e: any) {
      console.error('Error parsing speech:', e);
      setSaveMessage('Error connecting to Speech AI.');
    } finally {
      setTranscript('');
      setIsParsing(false);
    }
  };

  // Auto-Save Effect
  const isInitialMount = useRef(true);
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    const timeoutId = setTimeout(() => {
      saveFormToServer(false);
    }, 2000);
    return () => clearTimeout(timeoutId);
  }, [form, upperTeeth, lowerTeeth]);

  const currentPage = PAGES[currentPageIdx];

  const getPageStatus = (pageId: string): 'pending' | 'partial' | 'completed' => {
    const fieldsByPage: Record<string, (keyof typeof form)[]> = {
      case_history: ['chief_complaint', 'presenting_illness', 'past_medical_history', 'medication'],
      dental_status: ['treatment_suggestions', 'treatment_notes'],
      surgical: ['surgical_contraindications', 'teeth_indicated_for_extraction'],
      pdi: ['missing_teeth', 'acp_pdi_classification'],
      ortho: ['head_shape', 'face_shape', 'arch_shape', 'palatal_vault', 'dental_malocclusion'],
      perio: ['perio_notes'],
      soft_tissue: ['lip', 'gingiva', 'palate'],
    };

    const fields = fieldsByPage[pageId] || [];
    const filledCount = fields.filter(f => form[f] && (form[f] as string).trim().length > 0).length;
    
    if (filledCount === 0) return 'pending';
    if (filledCount === fields.length) return 'completed';
    return 'partial';
  };

  return (
    <div className="flex h-screen bg-[#061a38] text-white overflow-hidden">
      
      {/* LEFT PANE: Navigation & Assistant */}
      <div className="w-[350px] h-full flex flex-col bg-[#0a1f44]/90 backdrop-blur-2xl border-r border-white/10 relative z-20 shadow-2xl">
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition text-cyan-400 border border-white/10">
            <ArrowLeft size={18} />
          </button>
          <div className="text-right">
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest block">Case ID</span>
            <h2 className="text-sm font-bold">{caseId}</h2>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {PAGES.map((p, idx) => (
            <button
              key={p.id}
              onClick={() => setCurrentPageIdx(idx)}
              className={`
                w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all
                ${currentPageIdx === idx 
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' 
                  : 'text-white/50 hover:bg-white/5 hover:text-white border border-transparent'}
              `}
            >
              <div className={`${currentPageIdx === idx ? 'text-cyan-400' : 'text-white/30'}`}>
                {p.icon}
              </div>
              <span className="text-sm font-semibold flex-1 text-left">{p.title}</span>
              <StatusPill status={getPageStatus(p.id)} />
            </button>
          ))}
        </div>

        {/* AI Mic Widget (Compact) */}
        <div className="p-6 border-t border-white/10 bg-white/5 space-y-4">
          <div className="flex items-center space-x-4">
             <button
              onClick={handleSpeechToggle}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                isRecording ? 'bg-red-500 animate-pulse' : 'bg-cyan-500 hover:scale-105'
              }`}
            >
              {isRecording ? <Square size={20} fill="white" /> : <Mic size={24} />}
            </button>
            <div className="flex-1 min-w-0">
               <p className="text-xs font-bold text-cyan-400 uppercase tracking-tighter">AI Assistant</p>
               <p className="text-xs text-white/50 truncate">
                 {isRecording ? transcript || 'Listening...' : isParsing ? 'Parsing...' : 'Tap to speak'}
               </p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-2 mt-4">
            <button onClick={() => saveFormToServer(false)} className="py-2.5 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold transition-all flex items-center justify-center">
              <Save size={14} className="mr-2" /> Draft
            </button>
            <button onClick={() => saveFormToServer(true)} className="py-2.5 bg-cyan-500 hover:bg-cyan-400 rounded-lg text-xs font-bold transition-all flex items-center justify-center">
              <CheckCircle2 size={14} className="mr-2" /> Finish
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT PANE: Form Content */}
      <div className="flex-1 h-full overflow-y-auto bg-[#041126] flex flex-col">
        
        {/* Sticky Page Header */}
        <div className="sticky top-0 z-10 px-8 py-6 bg-[#041126]/80 backdrop-blur-xl border-b border-white/10 flex items-center justify-between">
           <div className="flex items-center space-x-3">
             <div className="p-2 bg-cyan-500/20 rounded-lg text-cyan-400">{currentPage.icon}</div>
             <h1 className="text-xl font-bold">{currentPage.title}</h1>
           </div>
           
           <div className="flex items-center space-x-4">
             {saveMessage && <span className="text-xs text-cyan-400 animate-pulse">{saveMessage}</span>}
             <div className="flex space-x-2">
               <button 
                 disabled={currentPageIdx === 0}
                 onClick={() => setCurrentPageIdx(p => p - 1)}
                 className="p-2 bg-white/5 hover:bg-white/10 rounded-lg disabled:opacity-30 border border-white/10"
               >
                 <ChevronLeft size={20} />
               </button>
               <button 
                 disabled={currentPageIdx === PAGES.length - 1}
                 onClick={() => setCurrentPageIdx(p => p + 1)}
                 className="p-2 bg-white/5 hover:bg-white/10 rounded-lg disabled:opacity-30 border border-white/10"
               >
                 <ChevronRight size={20} />
               </button>
             </div>
           </div>
        </div>

        <div className="flex-1 max-w-4xl w-full mx-auto p-8 pb-32">
          {/* Current Page Render */}
          {currentPage.id === 'case_history' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-300">
              <GlassPanel title="Case History">
                <LabeledTextEditor label="Chief Complaint" value={form.chief_complaint} onChange={(v) => updateField('chief_complaint', v)} />
                <LabeledTextEditor label="Presenting Illness" value={form.presenting_illness} onChange={(v) => updateField('presenting_illness', v)} />
                <LabeledTextEditor label="Past Medical History" value={form.past_medical_history} onChange={(v) => updateField('past_medical_history', v)} height={70} />
                <LabeledTextEditor label="Medication" value={form.medication} onChange={(v) => updateField('medication', v)} height={70} />
              </GlassPanel>
              
              <GlassPanel title="Habits">
                <div className="flex items-center justify-between w-full py-3 mb-4 bg-white/5 px-4 rounded-xl border border-white/5">
                  <span className="text-sm font-semibold text-white/90">Diet Preference</span>
                  <div className="flex bg-[#041126] rounded-lg p-1 border border-white/10">
                    <button type="button" onClick={() => updateField('diet', 'veg')} className={`px-4 py-1 rounded-md text-xs font-semibold ${form.diet === 'veg' ? 'bg-cyan-500 text-white shadow-lg' : 'text-white/40'}`}>Veg</button>
                    <button type="button" onClick={() => updateField('diet', 'non-veg')} className={`px-4 py-1 rounded-md text-xs font-semibold ${form.diet === 'non-veg' ? 'bg-cyan-500 text-white shadow-lg' : 'text-white/40'}`}>Non-Veg</button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
                  <YesNoRow title="Smoking" value={form.smoking} onChange={(v) => updateField('smoking', v)} />
                  <YesNoRow title="Pan Chewing" value={form.pan_chewing} onChange={(v) => updateField('pan_chewing', v)} />
                  <YesNoRow title="Gutkha" value={form.gutkha} onChange={(v) => updateField('gutkha', v)} />
                  <YesNoRow title="Thumb Chewing" value={form.thumb_chewing} onChange={(v) => updateField('thumb_chewing', v)} />
                  <YesNoRow title="Tongue Thrusting" value={form.tongue_thrusting} onChange={(v) => updateField('tongue_thrusting', v)} />
                  <YesNoRow title="Nail Biting" value={form.nail_biting} onChange={(v) => updateField('nail_biting', v)} />
                  <YesNoRow title="Lip Biting" value={form.lip_biting} onChange={(v) => updateField('lip_biting', v)} />
                  <YesNoRow title="Mouth Breathing" value={form.mouth_breathing} onChange={(v) => updateField('mouth_breathing', v)} />
                </div>
              </GlassPanel>
            </div>
          )}

          {currentPage.id === 'dental_status' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-300">
              <GlassPanel title="Interactive Tooth Chart">
                <p className="text-xs text-white/40 mb-6 italic">Click on each tooth to cycle through conditions: Normal, Caries, Missing, Extraction, Restoration.</p>
                <ArchView 
                  upperTeeth={upperTeeth} 
                  lowerTeeth={lowerTeeth} 
                  onToothClick={onToothClick} 
                />
              </GlassPanel>
              <GlassPanel title="Treatment Suggestions">
                <LabeledTextEditor label="Treatment Suggestions" value={form.treatment_suggestions} onChange={(v) => updateField('treatment_suggestions', v)} />
                <LabeledTextEditor label="Notes" value={form.treatment_notes} onChange={(v) => updateField('treatment_notes', v)} />
              </GlassPanel>
            </div>
          )}

          {currentPage.id === 'surgical' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-300">
               <GlassPanel title="Surgical Assessment">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <LabeledTextField label="Surgical Contraindications" value={form.surgical_contraindications} onChange={(v) => updateField('surgical_contraindications', v)} />
                    <LabeledTextField label="Teeth for Extraction" value={form.teeth_indicated_for_extraction} onChange={(v) => updateField('teeth_indicated_for_extraction', v)} />
                    <LabeledTextField label="Impacted Teeth" value={form.impacted_teeth_war} onChange={(v) => updateField('impacted_teeth_war', v)} />
                    <LabeledTextField label="Orthognathic Surgery Need" value={form.need_for_orthognathic_surgery} onChange={(v) => updateField('need_for_orthognathic_surgery', v)} />
                    <LabeledTextField label="Correction Type" value={form.type_of_orthognathic_corrections} onChange={(v) => updateField('type_of_orthognathic_corrections', v)} />
                    <LabeledTextField label="Growth/Swelling" value={form.growth_or_swelling_present} onChange={(v) => updateField('growth_or_swelling_present', v)} />
                 </div>
               </GlassPanel>
               <GlassPanel title="Additional Surgical Notes">
                 <LabeledTextEditor label="Treatment Suggestions" value={form.page3_treatment_suggestions} onChange={(v) => updateField('page3_treatment_suggestions', v)} height={70} />
                 <LabeledTextEditor label="Notes" value={form.page3_notes} onChange={(v) => updateField('page3_notes', v)} height={70} />
               </GlassPanel>
            </div>
          )}

          {currentPage.id === 'pdi' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-300">
               <GlassPanel title="Missing Teeth & PDI Classification">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <LabeledTextField label="Missing Teeth" value={form.missing_teeth} onChange={(v) => updateField('missing_teeth', v)} required />
                    <LabeledTextField label="Edentulousness" value={form.edentulousness} onChange={(v) => updateField('edentulousness', v)} />
                    <LabeledTextField label="ACP PDI Classification" value={form.acp_pdi_classification} onChange={(v) => updateField('acp_pdi_classification', v)} required />
                    <LabeledTextField label="Adjunct Therapy" value={form.abutment_adjunct_therapy} onChange={(v) => updateField('abutment_adjunct_therapy', v)} />
                    <LabeledTextField label="Inadequate Structure" value={form.abutment_inadequate_tooth_structure} onChange={(v) => updateField('abutment_inadequate_tooth_structure', v)} />
                    <LabeledTextField label="Occlusal Evaluation" value={form.occlusal_evaluation} onChange={(v) => updateField('occlusal_evaluation', v)} />
                    <LabeledTextField label="Class IV Variant" value={form.class_iv_variant} onChange={(v) => updateField('class_iv_variant', v)} />
                    <LabeledTextField label="Sieberts Classification" value={form.sieberts_classification} onChange={(v) => updateField('sieberts_classification', v)} />
                    <LabeledTextField label="Full Mouth Rehab" value={form.full_mouth_rehab_required} onChange={(v) => updateField('full_mouth_rehab_required', v)} />
                 </div>
               </GlassPanel>
            </div>
          )}

          {currentPage.id === 'ortho' && (
             <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-300">
               <GlassPanel title="Orthodontic Assessment">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <LabeledTextField label="Head Shape" value={form.head_shape} onChange={(v) => updateField('head_shape', v)} required />
                    <LabeledTextField label="Face Shape" value={form.face_shape} onChange={(v) => updateField('face_shape', v)} required />
                    <LabeledTextField label="Arch Shape" value={form.arch_shape} onChange={(v) => updateField('arch_shape', v)} required />
                    <LabeledTextField label="Palatal Vault" value={form.palatal_vault} onChange={(v) => updateField('palatal_vault', v)} required />
                    <LabeledTextField label="Dental Malocclusion" value={form.dental_malocclusion} onChange={(v) => updateField('dental_malocclusion', v)} required />
                    <LabeledTextField label="Skeletal Malocclusion" value={form.skeletal_malocclusion} onChange={(v) => updateField('skeletal_malocclusion', v)} />
                    <LabeledTextField label="Chin Prominence" value={form.chin_prominence} onChange={(v) => updateField('chin_prominence', v)} />
                    <LabeledTextField label="Nasolabial Angle" value={form.nasolabial_angle} onChange={(v) => updateField('nasolabial_angle', v)} />
                    <LabeledTextField label="Lip Examination" value={form.lip_examination} onChange={(v) => updateField('lip_examination', v)} />
                    <LabeledTextField label="Maxilla Features" value={form.maxilla_features} onChange={(v) => updateField('maxilla_features', v)} />
                    <LabeledTextField label="Mandible Features" value={form.mandible_features} onChange={(v) => updateField('mandible_features', v)} />
                    <LabeledTextField label="Interarch Relation" value={form.interarch_relation} onChange={(v) => updateField('interarch_relation', v)} />
                    <LabeledTextField label="Tooth Variations" value={form.individual_tooth_variations} onChange={(v) => updateField('individual_tooth_variations', v)} />
                 </div>
               </GlassPanel>
            </div>
          )}

          {currentPage.id === 'perio' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-300">
               <GlassPanel title="Periodontal Charting & Notes">
                 <LabeledTextEditor label="Periodontal Notes" value={form.perio_notes} onChange={(v) => updateField('perio_notes', v)} height={150} />
               </GlassPanel>
            </div>
          )}

          {currentPage.id === 'soft_tissue' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-300">
               <GlassPanel title="Extra/Intra-oral Examination">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <LabeledTextField label="Facial Form" value={form.facial_form} onChange={(v) => updateField('facial_form', v)} />
                    <LabeledTextField label="Profile Form" value={form.profile_form} onChange={(v) => updateField('profile_form', v)} />
                    <LabeledTextField label="Salivary Gland" value={form.salivary_gland} onChange={(v) => updateField('salivary_gland', v)} />
                    <LabeledTextField label="TM Joint" value={form.tm_joint} onChange={(v) => updateField('tm_joint', v)} />
                    <LabeledTextField label="Lymph Nodes" value={form.cervical_lymph_nodes} onChange={(v) => updateField('cervical_lymph_nodes', v)} />
                    <LabeledTextField label="Lip" value={form.lip} onChange={(v) => updateField('lip', v)} />
                    <LabeledTextField label="Gingiva" value={form.gingiva} onChange={(v) => updateField('gingiva', v)} />
                    <LabeledTextField label="Palate" value={form.palate} onChange={(v) => updateField('palate', v)} />
                 </div>
               </GlassPanel>
               <GlassPanel title="Frenum Attachments">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <LabeledTextField label="Upper Labial" value={form.labial_frenum_upper} onChange={(v) => updateField('labial_frenum_upper', v)} />
                    <LabeledTextField label="Lower Labial" value={form.labial_frenum_lower} onChange={(v) => updateField('labial_frenum_lower', v)} />
                    <LabeledTextField label="Upper Left Buccal" value={form.buccal_frenum_upper_left} onChange={(v) => updateField('buccal_frenum_upper_left', v)} />
                    <LabeledTextField label="Upper Right Buccal" value={form.buccal_frenum_upper_right} onChange={(v) => updateField('buccal_frenum_upper_right', v)} />
                 </div>
               </GlassPanel>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function GlassPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="p-8 bg-[#0a1f44]/50 border border-white/10 rounded-3xl relative overflow-hidden group hover:border-cyan-500/30 transition-colors shadow-xl">
      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 blur-3xl rounded-full"></div>
      <h3 className="text-sm font-bold mb-6 text-white/40 uppercase tracking-widest">{title}</h3>
      <div className="space-y-4">
        {children}
      </div>
    </section>
  );
}

function StatusPill({ status }: { status: 'pending' | 'partial' | 'completed' }) {
  const colors = {
    pending: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    partial: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    completed: 'bg-green-500/20 text-green-400 border-green-500/30',
  };
  return (
    <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${colors[status]}`}>
      {status.toUpperCase()}
    </div>
  );
}

