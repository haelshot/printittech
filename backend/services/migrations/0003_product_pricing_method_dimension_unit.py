from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('services', '0002_product_average_rating_product_total_ratings'),
    ]

    operations = [
        migrations.AddField(
            model_name='product',
            name='pricing_method',
            field=models.CharField(choices=[('per_copy', 'Per copy'), ('per_area', 'Per area (length x width)'), ('per_area_copy', 'Per area x copies'), ('flat', 'Flat price')], default='per_copy', max_length=30),
        ),
        migrations.AddField(
            model_name='product',
            name='dimension_unit',
            field=models.CharField(blank=True, default='cm', max_length=20),
        ),
    ]
