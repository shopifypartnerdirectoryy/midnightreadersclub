import {createFileRoute} from '@tanstack/react-router';
import {AdminPage} from '@/features/community/admin';
import {EditorialContentManager} from '@/features/community/editorial';
import {pageHead} from '@/features/community/types';
function AdminRouteComponent(){return <><AdminPage/><EditorialContentManager/></>;}
export const Route=createFileRoute('/_authenticated/admin')({head:()=>pageHead('Administration','Manage the Midnight Readers Club catalogue, submissions, activities and content.'),component:AdminRouteComponent});
