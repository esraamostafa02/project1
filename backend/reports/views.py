from rest_framework.decorators import api_view, permission_classes
from accounts.permissions import IsAdminRole
from rest_framework.response import Response

from .serializers import LibraryReportSerializer
from .services import generate_library_report


@api_view(['GET'])
@permission_classes([IsAdminRole])
def library_report(request):

    report_data = generate_library_report()

    serializer = LibraryReportSerializer(report_data)

    return Response(serializer.data)
