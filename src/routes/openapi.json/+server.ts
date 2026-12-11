import { json } from '@sveltejs/kit';
import { parse } from 'yaml';
import source from '../../../openapi.yaml?raw';

export function GET() {
	return json(parse(source));
}
