import { handleApi, json, parseBody, requireApiAdmin } from '@/lib/api'
import { getDb } from '@/lib/db/client'
import { approveCompany, rejectCompany } from '@/lib/services/auth-service'
import { companyReviewSchema } from '@/lib/validation'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handleApi(request, async () => {
    const admin = await requireApiAdmin()
    const { id } = await params
    const input = await parseBody(request, companyReviewSchema)
    if (input.action === 'approve') {
      await approveCompany(getDb(), id, admin.id)
    } else {
      await rejectCompany(getDb(), id, admin.id, input.reason!)
    }
    return json({
      ok: true,
      companyId: id,
      status: input.action === 'approve' ? 'approved' : 'rejected',
    })
  })
}
