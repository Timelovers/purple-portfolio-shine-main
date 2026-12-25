import { FormEvent, useEffect, useRef, useState } from 'react';
import { Download, Loader2, Lock } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  decryptResumePdf,
  fetchEncryptedResume,
  isPdfBytes,
  ResumeDecryptError,
  triggerPdfDownload,
} from '@/lib/resumeCrypto';

interface ResumePasscodeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CONTACT_EMAIL = '2822937768@qq.com';

const ResumePasscodeModal = ({ open, onOpenChange }: ResumePasscodeModalProps) => {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) {
      setPasscode('');
      setError('');
      setLoading(false);
      return;
    }

    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(timer);
  }, [open]);

  const handleSubmit = async (event?: FormEvent) => {
    event?.preventDefault();
    if (loading) return;

    const trimmed = passcode.trim();
    if (!trimmed) {
      setError(t('resume.error.empty'));
      inputRef.current?.focus();
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = await fetchEncryptedResume();
      const pdfBytes = await decryptResumePdf(payload, trimmed);
      if (!isPdfBytes(pdfBytes)) {
        throw new ResumeDecryptError('not-pdf');
      }
      triggerPdfDownload(pdfBytes);
      onOpenChange(false);
    } catch (caught) {
      if (caught instanceof ResumeDecryptError) {
        setError(t('resume.error.invalid'));
      } else {
        setError(t('resume.error.unavailable'));
      }
      inputRef.current?.focus();
      inputRef.current?.select();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md border-border bg-card sm:rounded-2xl">
        <DialogHeader>
          <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
            <Lock className="h-5 w-5" />
          </div>
          <DialogTitle>{t('resume.modal.title')}</DialogTitle>
          <DialogDescription>{t('resume.modal.prompt')}</DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="resume-passcode">{t('resume.modal.label')}</Label>
            <Input
              ref={inputRef}
              id="resume-passcode"
              name="resume-passcode"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              value={passcode}
              disabled={loading}
              placeholder={t('resume.modal.placeholder')}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'resume-passcode-error' : 'resume-passcode-hint'}
              onChange={(event) => {
                setPasscode(event.target.value);
                if (error) setError('');
              }}
            />
            {error ? (
              <p id="resume-passcode-error" className="text-sm text-destructive" role="alert">
                {error}
              </p>
            ) : (
              <p id="resume-passcode-hint" className="text-sm text-muted-foreground">
                {t('resume.modal.hint')}{' '}
                <a
                  href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(t('resume.modal.mailSubject'))}`}
                  className="text-primary underline-offset-4 hover:underline"
                >
                  {CONTACT_EMAIL}
                </a>
              </p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              {t('resume.modal.cancel')}
            </Button>
            <Button type="submit" disabled={loading} className="bg-gradient-purple text-primary-foreground">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t('resume.modal.loading')}
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  {t('resume.modal.submit')}
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ResumePasscodeModal;
