import { getAdminFirestore } from '@/lib/firebase/admin';
import type { CompanyMemberDoc } from '@/lib/types/models';
import type { CompanyRole } from '@/lib/types/roles';
import { logAuditEvent } from './audit.service';

export async function getCompanyMembership(
  companyId: string,
  uid: string
): Promise<CompanyMemberDoc | null> {
  const db = getAdminFirestore();
  const docSnap = await db
    .collection('companies')
    .doc(companyId)
    .collection('members')
    .doc(uid)
    .get();

  if (!docSnap.exists) {
    return null;
  }

  return docSnap.data() as CompanyMemberDoc;
}

export async function addCompanyMember(params: {
  companyId: string;
  uid: string;
  companyRole: CompanyRole;
  actorUid: string;
}): Promise<void> {
  const db = getAdminFirestore();
  const memberRef = db
    .collection('companies')
    .doc(params.companyId)
    .collection('members')
    .doc(params.uid);

  const memberData: CompanyMemberDoc = {
    uid: params.uid,
    companyId: params.companyId,
    companyRole: params.companyRole,
    invitedBy: params.actorUid,
    joinedAt: new Date().toISOString(),
  };

  await memberRef.set(memberData);

  await logAuditEvent({
    action: 'COMPANY_MEMBER_ADDED',
    actorUid: params.actorUid,
    actorRole: 'company_admin',
    targetCollection: `companies/${params.companyId}/members`,
    targetId: params.uid,
    after: memberData,
  });
}

export async function listCompanyMembers(companyId: string): Promise<CompanyMemberDoc[]> {
  const db = getAdminFirestore();
  const snapshot = await db
    .collection('companies')
    .doc(companyId)
    .collection('members')
    .get();

  return snapshot.docs.map((doc) => doc.data() as CompanyMemberDoc);
}
