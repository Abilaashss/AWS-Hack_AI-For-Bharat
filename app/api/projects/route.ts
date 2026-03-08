import { NextRequest, NextResponse } from 'next/server';
import { projectService } from '@/lib/services/project-service';
import { verifyAuth } from '@/lib/api/middleware';

export async function POST(request: NextRequest) {
    try {
        const user = await verifyAuth(request);
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { name, description } = body;

        const project = await projectService.createProject(user.id, name, description);

        return NextResponse.json({ data: project }, { status: 201 });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: error.statusCode || 500 });
    }
}

export async function GET(request: NextRequest) {
    try {
        const user = await verifyAuth(request);
        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const projectId = searchParams.get('id');

        if (projectId) {
            const project = await projectService.getProject(projectId);
            if (!project) {
                return NextResponse.json({ error: 'Not found' }, { status: 404 });
            }

            // Basic security check: user must be a collaborator
            const collabs = await projectService.getCollaborators(projectId);
            if (!collabs.find(c => c.userId === user.id)) {
                return NextResponse.json({ error: 'Unauthorized to view this project' }, { status: 403 });
            }

            return NextResponse.json({ data: project });
        }

        const projects = await projectService.listProjects(user.id);
        return NextResponse.json({ data: projects });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: error.statusCode || 500 });
    }
}
