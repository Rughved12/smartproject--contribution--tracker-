import { AlertTriangle } from 'lucide-react';

export default function DisclaimerBanner({ text }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
      <div>
        <span className="font-semibold">Evaluation Notice: </span>
        {text ||
          'Task completion is only an indicator of activity, not definitive proof of actual effort or quality. Review uploaded work artifacts and activity logs when evaluating individual contributions.'}
      </div>
    </div>
  );
}
