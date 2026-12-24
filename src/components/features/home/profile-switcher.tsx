"use client";
import { useState } from 'react'
import { Icon } from '@/components/icons'
import { Modal } from '@/components/ui/dialog'
import { SelectField } from '@/components/ui/select-field'
import { departments, levels, schools, type Profile } from '@/lib/demo-data'
import { gold, quiet } from '@/lib/ui-styles'

export function ProfileSwitcher({ profile, apply, close }: { profile: Profile; apply: (next: Profile) => void; close: () => void }) {
  const [draft, setDraft] = useState(profile)
  return <Modal title="Switch department & level" close={close}>
    <p className={`mb-4 ${quiet}`}>Choose which semester and department to show in My Hub. No login required.</p>
    <form className="grid gap-3" onSubmit={e => { e.preventDefault(); apply(draft) }}>
      <SelectField label="School / faculty" value={draft.school} items={schools} change={school => setDraft({ ...draft, school, department: departments[school][0] })} />
      <SelectField label="Department" value={draft.department} items={departments[draft.school]} change={department => setDraft({ ...draft, department })} />
      <SelectField label="Level" value={draft.level} items={levels} change={level => setDraft({ ...draft, level })} />
      <SelectField label="Semester" value={draft.semester} items={['1st', '2nd']} change={semester => setDraft({ ...draft, semester })} />
      <button className={gold}>Apply to My Hub <Icon name="arrow" size={16} /></button>
    </form>
  </Modal>
}
