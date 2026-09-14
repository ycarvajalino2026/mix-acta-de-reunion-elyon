/**
 * =======================================================================
 * MÓDULO DE GRABACIÓN DE AUDIO CONTINUO Y PROCESAMIENTO
 * INSTITUCIÓN DE EDUCACIÓN PARA EL TRABAJO Y DESARROLLO HUMANO ELYON YIREH
 * "Tu proyecto de Universidad"
 * 
 * Grabación continua sin límite de tiempo para navegadores móviles y desktop.
 * Autoría: Desarrollado por Yesith Carvajalino
 * =======================================================================
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Square,
  Pause,
  Play,
  Upload,
  FileAudio,
  Sparkles,
  RefreshCw,
  Clock,
  Volume2,
  FileText,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

interface AudioRecorderProps {
  onGenerateWithAI: (data: {
    audioBlob?: Blob;
    audioBase64?: string;
    audioMimeType?: string;
    transcriptText?: string;
    contextNotes?: string;
  }) => Promise<void>;
  isProcessing: boolean;
}

export const AudioRecorder: React.FC<AudioRecorderProps> = ({
  onGenerateWithAI,
  isProcessing,
}) => {
  const [mode, setMode] = useState<'record' | 'upload' | 'transcript'>('record');
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [transcriptText, setTranscriptText] = useState('');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [contextNotes, setContextNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);

  // Timer counter during active recording
  useEffect(() => {
    if (isRecording && !isPaused) {
      timerRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRecording, isPaused]);

  // Clean up object URLs and active mic streams on unmount
  useEffect(() => {
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [audioUrl]);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const getSupportedMimeType = () => {
    const types = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/ogg;codecs=opus',
      'audio/mp4',
      'audio/aac',
    ];
    for (const t of types) {
      if (MediaRecorder.isTypeSupported(t)) {
        return t;
      }
    }
    return '';
  };

  const startRecording = async () => {
    setErrorMsg(null);
    audioChunksRef.current = [];
    setAudioBlob(null);
    setLiveTranscript('');
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setDuration(0);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      streamRef.current = stream;
      const mimeType = getSupportedMimeType();
      const options: MediaRecorderOptions = {
        ...(mimeType ? { mimeType } : {}),
        audioBitsPerSecond: 32000,
      };

      const mediaRecorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const finalBlob = new Blob(audioChunksRef.current, {
          type: mimeType || 'audio/webm',
        });
        setAudioBlob(finalBlob);
        const url = URL.createObjectURL(finalBlob);
        setAudioUrl(url);

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
      };

      // Request data in chunks every 1 second to ensure continuous buffering
      mediaRecorder.start(1000);
      setIsRecording(true);
      setIsPaused(false);

      // Start Web Speech Recognition as real-time audio detection & fallback if supported
      try {
        const SpeechRecognition =
          (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
          const recognition = new SpeechRecognition();
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.lang = 'es-CO';
          
          let accumulatedFinal = '';
          recognition.onresult = (event: any) => {
            let interim = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
              if (event.results[i].isFinal) {
                accumulatedFinal += event.results[i][0].transcript + ' ';
              } else {
                interim += event.results[i][0].transcript;
              }
            }
            const fullText = (accumulatedFinal + ' ' + interim).trim();
            if (fullText) {
              setLiveTranscript(fullText);
            }
          };

          recognition.onerror = (e: any) => {
            console.log('Aviso de reconocimiento de voz:', e?.error);
          };

          recognition.onend = () => {
            // Auto restart recognition if still recording (browsers often stop after pauses)
            if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
              try {
                recognition.start();
              } catch (e) {}
            }
          };

          recognition.start();
          recognitionRef.current = recognition;
        }
      } catch (speechErr) {
        console.log('Web Speech API no disponible en este navegador');
      }
    } catch (err: any) {
      console.error('Error accediendo al micrófono:', err);
      setErrorMsg(
        'No se pudo acceder al micrófono. Por favor verifica los permisos de audio en tu navegador o celular.'
      );
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
    }
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
    }
  };

  const cleanupSpeechRecognition = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      recognitionRef.current = null;
    }
  };

  const stopRecording = () => {
    cleanupSpeechRecognition();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.requestData();
      } catch (e) {}
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
    }
  };

  // Gracefully stop the recorder and return the finalized Blob via Promise
  const stopAndGetBlob = (): Promise<Blob> => {
    cleanupSpeechRecognition();
    return new Promise((resolve, reject) => {
      const recorder = mediaRecorderRef.current;
      if (!recorder || recorder.state === 'inactive') {
        if (audioBlob) {
          resolve(audioBlob);
        } else {
          reject(new Error('No se ha encontrado ninguna grabación de audio.'));
        }
        return;
      }

      recorder.onstop = () => {
        const mimeType = getSupportedMimeType();
        const finalBlob = new Blob(audioChunksRef.current, {
          type: mimeType || 'audio/webm',
        });
        setAudioBlob(finalBlob);
        const url = URL.createObjectURL(finalBlob);
        setAudioUrl(url);

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
        setIsRecording(false);
        setIsPaused(false);
        resolve(finalBlob);
      };

      try {
        recorder.requestData();
      } catch (e) {}
      recorder.stop();
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setUploadedFile(file);
      setAudioBlob(file);
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
      setAudioUrl(URL.createObjectURL(file));
      setErrorMsg(null);
    }
  };

  // Convert blob to base64 robustly
  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        if (!result) {
          reject(new Error('No se pudo convertir el audio a formato transferible.'));
          return;
        }
        const commaIndex = result.indexOf(',');
        const base64 = commaIndex !== -1 ? result.slice(commaIndex + 1) : result;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  // One-click Stop and Send to AI directly
  const handleStopAndGenerate = async () => {
    setErrorMsg(null);
    try {
      const finalBlob = await stopAndGetBlob();
      if (!finalBlob || finalBlob.size < 500) {
        if (liveTranscript.trim()) {
          // If audio is small but we got text transcript, send text transcript
          await onGenerateWithAI({
            transcriptText: liveTranscript,
            contextNotes,
          });
          return;
        }
        setErrorMsg('La grabación de audio fue muy corta o vacía. Por favor habla al micrófono al menos unos segundos.');
        return;
      }

      const base64 = await blobToBase64(finalBlob);
      await onGenerateWithAI({
        audioBlob: finalBlob,
        audioBase64: base64,
        audioMimeType: finalBlob.type || 'audio/webm',
        transcriptText: liveTranscript,
        contextNotes,
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Error procesando la grabación.');
    }
  };

  const handleSubmit = async () => {
    setErrorMsg(null);

    try {
      if (mode === 'record') {
        if (isRecording) {
          await handleStopAndGenerate();
          return;
        }

        if (!audioBlob) {
          setErrorMsg('Por favor realiza una grabación de audio antes de generar.');
          return;
        }

        const base64 = await blobToBase64(audioBlob);
        await onGenerateWithAI({
          audioBlob,
          audioBase64: base64,
          audioMimeType: audioBlob.type || 'audio/webm',
          transcriptText: liveTranscript,
          contextNotes,
        });
      } else if (mode === 'upload') {
        if (!uploadedFile) {
          setErrorMsg('Por favor sube un archivo de audio.');
          return;
        }
        const base64 = await blobToBase64(uploadedFile);
        await onGenerateWithAI({
          audioBlob: uploadedFile,
          audioBase64: base64,
          audioMimeType: uploadedFile.type || 'audio/webm',
          contextNotes,
        });
      } else {
        if (!transcriptText.trim()) {
          setErrorMsg('Por favor ingresa la transcripción o notas de la reunión.');
          return;
        }

        await onGenerateWithAI({
          transcriptText,
          contextNotes,
        });
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error procesando la reunión.');
    }
  };

  return (
    <div
      id="audio-recorder-container"
      className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden"
    >
      {/* Selector Tabs: Grabación continua, Subir audio, o Transcripción */}
      <div className="flex border-b border-neutral-200 bg-neutral-50/70 p-1.5 gap-1 text-xs font-semibold">
        <button
          type="button"
          id="tab-mode-record"
          onClick={() => setMode('record')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg transition-all cursor-pointer ${
            mode === 'record'
              ? 'bg-white text-[#1e3a8a] shadow-xs font-bold border border-neutral-200/80'
              : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
          }`}
        >
          <Mic className="w-4 h-4 text-red-600" />
          <span>Grabar en vivo</span>
        </button>

        <button
          type="button"
          id="tab-mode-upload"
          onClick={() => setMode('upload')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg transition-all cursor-pointer ${
            mode === 'upload'
              ? 'bg-white text-[#1e3a8a] shadow-xs font-bold border border-neutral-200/80'
              : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
          }`}
        >
          <Upload className="w-4 h-4 text-[#1e3a8a]" />
          <span>Subir audio</span>
        </button>

        <button
          type="button"
          id="tab-mode-transcript"
          onClick={() => setMode('transcript')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg transition-all cursor-pointer ${
            mode === 'transcript'
              ? 'bg-white text-[#1e3a8a] shadow-xs font-bold border border-neutral-200/80'
              : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
          }`}
        >
          <FileText className="w-4 h-4 text-amber-600" />
          <span>Texto / Transcripción</span>
        </button>
      </div>

      <div className="p-5 sm:p-7">
        {errorMsg && (
          <div className="mb-4 p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* TAB 1: CONTINUOUS RECORDING (No time limit) */}
        {mode === 'record' && (
          <div className="flex flex-col items-center justify-center py-4">
            {/* Live recording status badge */}
            <div className="flex items-center gap-2 mb-4">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                  isRecording
                    ? isPaused
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-red-100 text-red-700 animate-pulse'
                    : audioBlob
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-neutral-100 text-neutral-600'
                }`}
              >
                {isRecording ? (
                  isPaused ? (
                    <>
                      <Pause className="w-3.5 h-3.5" /> En Pausa
                    </>
                  ) : (
                    <>
                      <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
                      Grabando Reunión (Continuo)
                    </>
                  )
                ) : audioBlob ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> Grabación lista
                  </>
                ) : (
                  <>
                    <Clock className="w-3.5 h-3.5" /> Sin límite de tiempo
                  </>
                )}
              </span>
            </div>

            {/* Huge Digital Timer */}
            <div className="text-4xl sm:text-5xl font-mono font-black text-neutral-900 tracking-tight my-2">
              {formatTime(duration)}
            </div>

            {/* Audio Wave animation while recording */}
            {isRecording && !isPaused && (
              <div className="flex items-center justify-center gap-1 my-4 h-8">
                {[40, 70, 30, 90, 50, 80, 60, 100, 45, 85, 35, 75].map((h, i) => (
                  <div
                    key={i}
                    style={{ height: `${h}%` }}
                    className="w-1 bg-[#1e3a8a] rounded-full animate-pulse transition-all"
                  />
                ))}
              </div>
            )}

            {/* Recording Controls */}
            <div className="flex items-center justify-center gap-3 mt-4">
              {!isRecording ? (
                <button
                  type="button"
                  id="start-recording-btn"
                  onClick={startRecording}
                  disabled={isProcessing}
                  className="flex items-center gap-2.5 px-6 py-3.5 bg-red-600 hover:bg-red-700 text-white rounded-full font-bold text-sm shadow-md hover:shadow-lg transition-all transform hover:scale-105 cursor-pointer active:scale-95"
                >
                  <Mic className="w-5 h-5" />
                  <span>{audioBlob ? 'Grabar de nuevo' : 'Iniciar Grabación'}</span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {isPaused ? (
                    <button
                      type="button"
                      id="resume-recording-btn"
                      onClick={resumeRecording}
                      className="flex items-center gap-2 px-4 py-2.5 bg-neutral-800 hover:bg-neutral-900 text-white rounded-xl font-medium text-xs shadow-xs transition-colors cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-white" />
                      <span>Reanudar</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      id="pause-recording-btn"
                      onClick={pauseRecording}
                      className="flex items-center gap-2 px-4 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-medium text-xs shadow-xs transition-colors cursor-pointer"
                    >
                      <Pause className="w-4 h-4" />
                      <span>Pausar</span>
                    </button>
                  )}

                  <button
                    type="button"
                    id="stop-and-generate-recording-btn"
                    onClick={handleStopAndGenerate}
                    disabled={isProcessing}
                    className="flex items-center gap-2 px-5 py-2.5 bg-[#1e3a8a] hover:bg-[#172554] text-white rounded-xl font-bold text-xs shadow-md transition-all cursor-pointer ring-2 ring-blue-300"
                  >
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Finalizar y Generar Acta</span>
                  </button>

                  <button
                    type="button"
                    id="stop-recording-btn"
                    onClick={stopRecording}
                    className="flex items-center gap-1.5 px-3.5 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-xl font-medium text-xs transition-colors cursor-pointer border border-neutral-300"
                  >
                    <Square className="w-3.5 h-3.5 fill-neutral-600" />
                    <span>Solo parar</span>
                  </button>
                </div>
              )}
            </div>

            {/* Live voice feedback indicator if speech recognition is active */}
            {liveTranscript && isRecording && (
              <div className="w-full max-w-lg mt-4 p-3 bg-blue-50/80 rounded-xl border border-blue-200 text-left text-xs text-neutral-800 animate-fadeIn">
                <span className="text-[10px] font-bold text-[#1e3a8a] uppercase flex items-center gap-1.5 mb-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Voz detectada en tiempo real:
                </span>
                <p className="italic text-neutral-700 line-clamp-3">"{liveTranscript}"</p>
              </div>
            )}

            {/* Audio Playback preview */}
            {audioUrl && !isRecording && (
              <div className="w-full max-w-md mt-6 p-3 bg-neutral-50 rounded-xl border border-neutral-200 flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs text-neutral-600 font-medium">
                  <span className="flex items-center gap-1.5">
                    <Volume2 className="w-4 h-4 text-[#1e3a8a]" /> Escuchar grabación:
                  </span>
                  <span>{formatTime(duration)}</span>
                </div>
                <audio controls src={audioUrl} className="w-full h-9 rounded-lg" />
              </div>
            )}
          </div>
        )}

        {/* TAB 2: UPLOAD AUDIO FILE */}
        {mode === 'upload' && (
          <div className="flex flex-col items-center justify-center py-4">
            <input
              type="file"
              id="audio-file-input"
              accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm,.aac"
              onChange={handleFileUpload}
              className="hidden"
            />
            <label
              htmlFor="audio-file-input"
              className="w-full max-w-md flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed border-neutral-300 hover:border-[#1e3a8a] bg-neutral-50/60 hover:bg-blue-50/20 transition-all cursor-pointer text-center"
            >
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-[#1e3a8a] flex items-center justify-center mb-3">
                <FileAudio className="w-6 h-6" />
              </div>
              <span className="text-sm font-semibold text-neutral-800 mb-1">
                {uploadedFile ? uploadedFile.name : 'Selecciona o arrastra tu archivo de audio'}
              </span>
              <span className="text-xs text-neutral-500">
                Formatos compatibles: MP3, WAV, M4A, WEBM, OGG
              </span>
            </label>

            {audioUrl && (
              <div className="w-full max-w-md mt-4 p-3 bg-neutral-50 rounded-xl border border-neutral-200">
                <audio controls src={audioUrl} className="w-full h-9" />
              </div>
            )}
          </div>
        )}

        {/* TAB 3: TEXT TRANSCRIPT */}
        {mode === 'transcript' && (
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-neutral-800">
              Transcripción o contenido detallado de la reunión:
            </label>
            <textarea
              id="transcript-textarea"
              rows={6}
              value={transcriptText}
              onChange={(e) => setTranscriptText(e.target.value)}
              placeholder="Pega aquí la transcripción automática de Teams, Zoom, Google Meet o tus notas de la sesión..."
              className="w-full p-3.5 text-xs text-neutral-900 bg-white border border-neutral-300 rounded-xl focus:outline-none focus:border-[#1e3a8a] focus:ring-1 focus:ring-[#1e3a8a] leading-relaxed"
            />
          </div>
        )}

        {/* Optional Context Notes (Attendees, specific topic focus) */}
        <div className="mt-4 pt-4 border-t border-neutral-200">
          <label className="block text-xs font-semibold text-neutral-700 mb-1">
            Contexto institucional o asistentes específicos (opcional):
          </label>
          <input
            type="text"
            id="context-notes-input"
            value={contextNotes}
            onChange={(e) => setContextNotes(e.target.value)}
            placeholder="Ej: Reunión de Consejo Académico - Temas: Acreditación y presupuesto"
            className="w-full px-3 py-2 text-xs bg-white border border-neutral-300 rounded-lg focus:outline-none focus:border-[#1e3a8a] text-neutral-900"
          />
        </div>

        {/* Action Button: Generate Official Acta with Gemini AI */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <span className="text-[11px] text-neutral-500 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Estructura estricta conforme a la plantilla institucional Elyon Yireh
          </span>

          <button
            type="button"
            id="generate-acta-ai-btn"
            onClick={handleSubmit}
            disabled={
              isProcessing ||
              (mode === 'record' && !isRecording && !audioBlob) ||
              (mode === 'upload' && !uploadedFile) ||
              (mode === 'transcript' && !transcriptText.trim())
            }
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer ${
              isProcessing
                ? 'bg-neutral-300 text-neutral-600 cursor-not-allowed'
                : 'bg-[#1e3a8a] hover:bg-[#172554] text-white ring-2 ring-blue-300'
            }`}
          >
            {isProcessing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
                <span>Generando Acta Oficial con IA...</span>
              </>
            ) : isRecording ? (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Finalizar Grabación y Generar Acta</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Generar Acta Oficial con IA</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
