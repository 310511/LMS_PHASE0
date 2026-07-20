import { Router, Request, Response } from 'express';
import { getSupabase, FacultyRow } from '../supabase.js';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, email } = req.body;

    if (!name?.trim() || !email?.trim()) {
      res.status(400).json({ error: 'Name and email are required' });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedName = name.trim();
    const supabase = getSupabase();

    const { data: existing, error: fetchError } = await supabase
      .from('faculty')
      .select('*')
      .eq('email', normalizedEmail)
      .maybeSingle();

    if (fetchError) {
      res.status(500).json({ error: fetchError.message });
      return;
    }

    if (existing) {
      if (existing.name !== normalizedName) {
        const { data: updated, error: updateError } = await supabase
          .from('faculty')
          .update({ name: normalizedName })
          .eq('id', existing.id)
          .select()
          .single();

        if (updateError) {
          res.status(500).json({ error: updateError.message });
          return;
        }
        res.json(updated as FacultyRow);
        return;
      }
      res.json(existing as FacultyRow);
      return;
    }

    const { data: created, error: insertError } = await supabase
      .from('faculty')
      .insert({ name: normalizedName, email: normalizedEmail })
      .select()
      .single();

    if (insertError) {
      res.status(500).json({ error: insertError.message });
      return;
    }

    res.status(201).json(created as FacultyRow);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
