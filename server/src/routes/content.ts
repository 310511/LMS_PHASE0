import { Router, Request, Response } from 'express';
import {
  getSupabase,
  mapContent,
  CONTENT_SELECT,
  ContentRow,
} from '../supabase.js';
import { deleteFromStorage } from '../storage.js';

const router = Router();

function parseIdParam(param: string | string[]): number {
  const value = Array.isArray(param) ? param[0] : param;
  return parseInt(value, 10);
}

async function getContentWithFaculty(id: number) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('content')
    .select(CONTENT_SELECT)
    .eq('id', id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return undefined;
  return mapContent(data);
}

router.get('/', async (req: Request, res: Response) => {
  try {
    const { q, faculty } = req.query;
    const supabase = getSupabase();

    let query = supabase.from('content').select(CONTENT_SELECT);

    if (q && typeof q === 'string' && q.trim()) {
      const term = `%${q.trim()}%`;
      query = query.or(`title.ilike.${term},body.ilike.${term}`);
    }

    if (faculty && typeof faculty === 'string' && faculty.trim()) {
      const { data: facultyRows, error: facultyError } = await supabase
        .from('faculty')
        .select('id')
        .ilike('name', `%${faculty.trim()}%`);

      if (facultyError) {
        res.status(500).json({ error: facultyError.message });
        return;
      }

      const ids = facultyRows?.map((f) => f.id) ?? [];
      if (ids.length === 0) {
        res.json([]);
        return;
      }
      query = query.in('faculty_id', ids);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    res.json((data ?? []).map(mapContent));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseIdParam(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid content ID' });
      return;
    }

    const item = await getContentWithFaculty(id);
    if (!item) {
      res.status(404).json({ error: 'Content not found' });
      return;
    }

    res.json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const { facultyId, title, body, linkUrl, filePath, fileName } = req.body;

    if (!facultyId || !title?.trim()) {
      res.status(400).json({ error: 'Faculty ID and title are required' });
      return;
    }

    const supabase = getSupabase();

    const { data: faculty, error: facultyError } = await supabase
      .from('faculty')
      .select('id')
      .eq('id', facultyId)
      .maybeSingle();

    if (facultyError) {
      res.status(500).json({ error: facultyError.message });
      return;
    }
    if (!faculty) {
      res.status(400).json({ error: 'Invalid faculty ID' });
      return;
    }

    const { data: created, error: insertError } = await supabase
      .from('content')
      .insert({
        faculty_id: facultyId,
        title: title.trim(),
        body: body?.trim() || '',
        link_url: linkUrl?.trim() || null,
        file_path: filePath || null,
        file_name: fileName || null,
      })
      .select('id')
      .single();

    if (insertError) {
      res.status(500).json({ error: insertError.message });
      return;
    }

    const item = await getContentWithFaculty(created.id);
    res.status(201).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseIdParam(req.params.id);
    const { facultyId, title, body, linkUrl, filePath, fileName, removeFile } = req.body;

    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid content ID' });
      return;
    }

    const supabase = getSupabase();

    const { data: existing, error: fetchError } = await supabase
      .from('content')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (fetchError) {
      res.status(500).json({ error: fetchError.message });
      return;
    }
    if (!existing) {
      res.status(404).json({ error: 'Content not found' });
      return;
    }

    const row = existing as ContentRow;

    if (row.faculty_id !== facultyId) {
      res.status(403).json({ error: 'You can only edit your own content' });
      return;
    }

    let newFilePath = row.file_path;
    let newFileName = row.file_name;

    if (removeFile && row.file_path) {
      await deleteFromStorage(row.file_path);
      newFilePath = null;
      newFileName = null;
    }

    if (filePath) {
      if (row.file_path && row.file_path !== filePath) {
        await deleteFromStorage(row.file_path);
      }
      newFilePath = filePath;
      newFileName = fileName || null;
    }

    const { error: updateError } = await supabase
      .from('content')
      .update({
        title: title?.trim() || row.title,
        body: body?.trim() ?? row.body,
        link_url: linkUrl !== undefined ? linkUrl?.trim() || null : row.link_url,
        file_path: newFilePath,
        file_name: newFileName,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (updateError) {
      res.status(500).json({ error: updateError.message });
      return;
    }

    const item = await getContentWithFaculty(id);
    res.json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseIdParam(req.params.id);
    const facultyId = parseInt(req.query.facultyId as string, 10);

    if (isNaN(id)) {
      res.status(400).json({ error: 'Invalid content ID' });
      return;
    }

    const supabase = getSupabase();

    const { data: existing, error: fetchError } = await supabase
      .from('content')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (fetchError) {
      res.status(500).json({ error: fetchError.message });
      return;
    }
    if (!existing) {
      res.status(404).json({ error: 'Content not found' });
      return;
    }

    const row = existing as ContentRow;

    if (isNaN(facultyId) || row.faculty_id !== facultyId) {
      res.status(403).json({ error: 'You can only delete your own content' });
      return;
    }

    await deleteFromStorage(row.file_path);

    const { error: deleteError } = await supabase.from('content').delete().eq('id', id);

    if (deleteError) {
      res.status(500).json({ error: deleteError.message });
      return;
    }

    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
